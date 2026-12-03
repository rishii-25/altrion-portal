import { NextResponse, type NextRequest } from 'next/server';
import { getProject } from '@/content/projects';
import { generateReply, KeyError, type ChatTurn } from '@/lib/ai';
import { FREE_MESSAGES, getOwnKey, OWN_KEY_LIMIT, setOwnKeyStatus, todayIST } from '@/lib/own-key';
import { loadProgress } from '@/lib/progress';
import { firstName, getProfile } from '@/lib/session';
import { createSupabaseAdmin } from '@/lib/supabase/server';
import { buildSystemPrompt, STUCK_THRESHOLD } from '@/lib/tutor';

export const dynamic = 'force-dynamic';

// Last 4 questions and answers are enough context, and keep each request small.
const HISTORY_TURNS = 8;
const MAX_CHARS = 2000;

const NEED_KEY = (free: number, broken: boolean) =>
  broken
    ? 'Your Gemini key isn’t working any more. Paste a new one to keep chatting.'
    : free > 0
      ? `You've used your ${free} free tutor messages for today. Connect your own free Gemini key (takes 2 minutes) to keep going, or come back after midnight.`
      : 'Connect your free Gemini key to start chatting with the tutor. It takes 2 minutes.';

export async function POST(request: NextRequest) {
  const profile = await getProfile();
  if (!profile) return NextResponse.json({ error: 'Please sign in again.' }, { status: 401 });
  if (profile.role !== 'student') return NextResponse.json({ error: 'The tutor is for students.' }, { status: 403 });
  const project = getProject(profile.project_id);
  if (!project) return NextResponse.json({ error: 'Choose your project first.' }, { status: 400 });

  let message = '';
  try {
    const body = await request.json();
    message = String(body?.message ?? '').trim();
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }
  if (!message) return NextResponse.json({ error: 'Type a question first.' }, { status: 400 });
  if (message.length > MAX_CHARS) {
    return NextResponse.json({ error: `Keep messages under ${MAX_CHARS} characters. Paste only the part of the code that matters.` }, { status: 400 });
  }

  const admin = createSupabaseAdmin();
  const day = todayIST();
  const free = FREE_MESSAGES();
  const own = await getOwnKey(profile.id).catch(() => null);

  const { data: used, error: usageErr } = await admin.rpc('bump_usage', { p_user: profile.id, p_day: day });
  if (usageErr) return NextResponse.json({ error: 'The tutor is unavailable right now. Try again shortly.' }, { status: 500 });
  if (own && Number(used) > OWN_KEY_LIMIT()) {
    return NextResponse.json({ error: `That's ${OWN_KEY_LIMIT()} messages today. Take a break and continue tomorrow.`, remaining: 0 }, { status: 429 });
  }

  /** Counts one free message on Altrion's key; returns how many are left, or -1 when none are. */
  async function takeFree(): Promise<number> {
    if (free <= 0) return -1;
    const { data: n, error } = await admin.rpc('bump_shared_usage', { p_user: profile!.id, p_day: day });
    if (error) return -1;
    return Number(n) > free ? -1 : free - Number(n);
  }

  // Without a working key of their own, the student uses the free messages.
  let freeLeft: number | null = null;
  if (!own || own.status === 'invalid') {
    freeLeft = await takeFree();
    if (freeLeft < 0) return NextResponse.json({ error: NEED_KEY(free, own?.status === 'invalid'), remaining: 0, needKey: true }, { status: 403 });
  }

  const progress = await loadProgress(profile.id, project.id);
  const milestoneIndex = Math.min(progress.current, 3);

  const { count: attempts } = await admin
    .from('chat_messages')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', profile.id)
    .eq('project_id', project.id)
    .eq('milestone_index', milestoneIndex)
    .eq('role', 'user');

  const { data: recent } = await admin
    .from('chat_messages')
    .select('role, content')
    .eq('user_id', profile.id)
    .eq('project_id', project.id)
    .order('id', { ascending: false })
    .limit(HISTORY_TURNS);

  const history: ChatTurn[] = ((recent as ChatTurn[]) ?? []).reverse();
  // Models expect the conversation to start with the user.
  while (history.length && history[0].role !== 'user') history.shift();

  const system = buildSystemPrompt({
    studentName: firstName(profile),
    project,
    progress,
    attempts: attempts ?? 0,
  });

  const turns: ChatTurn[] = [...history, { role: 'user', content: message }];
  let reply: string;
  let notice = '';
  try {
    if (own && freeLeft === null) {
      try {
        reply = await generateReply(system, turns, { apiKey: own.key });
        if (own.status !== 'ok') await setOwnKeyStatus(profile.id, 'ok');
      } catch (e) {
        if (!(e instanceof KeyError)) throw e;
        // Their key failed: note it, and answer from the free messages if any are left.
        await setOwnKeyStatus(profile.id, e.kind);
        freeLeft = await takeFree();
        const why = e.kind === 'invalid' ? 'Your Gemini key isn’t working any more' : 'Your Gemini key has reached Google’s free limit for now';
        if (freeLeft < 0) {
          const error = e.kind === 'invalid' ? `${why}. Paste a new one to keep chatting.` : `${why}. It resets daily, so try again in a few hours.`;
          return NextResponse.json({ error, remaining: 0, needKey: e.kind === 'invalid' }, { status: e.kind === 'invalid' ? 403 : 429 });
        }
        notice = `${why}, so this answer used one of your free messages. Check your key in Settings.`;
        reply = await generateReply(system, turns);
      }
    } else {
      reply = await generateReply(system, turns);
    }
  } catch (e) {
    console.error('tutor error', e);
    return NextResponse.json({ error: 'The tutor could not answer just now. Try again in a moment.' }, { status: 502 });
  }

  await admin.from('chat_messages').insert([
    { user_id: profile.id, project_id: project.id, milestone_index: milestoneIndex, role: 'user', content: message },
    { user_id: profile.id, project_id: project.id, milestone_index: milestoneIndex, role: 'assistant', content: reply },
  ]);
  await admin.from('profiles').update({ last_active_at: new Date().toISOString() }).eq('id', profile.id);

  // Monitoring: many questions on the same milestone means the student may be stuck.
  if ((attempts ?? 0) + 1 >= STUCK_THRESHOLD) {
    const { data: open } = await admin
      .from('flags')
      .select('id')
      .eq('user_id', profile.id)
      .eq('kind', 'stuck')
      .eq('milestone_index', milestoneIndex)
      .eq('resolved', false)
      .maybeSingle();
    if (!open) {
      await admin.from('flags').insert({
        user_id: profile.id,
        kind: 'stuck',
        milestone_index: milestoneIndex,
        detail: `${(attempts ?? 0) + 1} tutor questions on "${project.milestones[milestoneIndex].title}" without submitting it.`,
      });
      await admin.from('nudges').insert({
        user_id: profile.id,
        message: `This step seems tricky, so your mentor has been told and will go through "${project.milestones[milestoneIndex].title}" with you in your next review.`,
      });
    }
  }

  return NextResponse.json({ reply, remaining: freeLeft, ownKey: freeLeft === null, notice: notice || undefined });
}
