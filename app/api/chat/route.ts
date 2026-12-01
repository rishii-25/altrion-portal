import { NextResponse, type NextRequest } from 'next/server';
import { getProject } from '@/content/projects';
import { generateReply, type ChatTurn } from '@/lib/ai';
import { loadProgress } from '@/lib/progress';
import { firstName, getProfile } from '@/lib/session';
import { createSupabaseAdmin } from '@/lib/supabase/server';
import { buildSystemPrompt, STUCK_THRESHOLD } from '@/lib/tutor';

export const dynamic = 'force-dynamic';

const HISTORY_TURNS = 12;
const MAX_CHARS = 2000;

function todayIST(): string {
  // Daily limits reset at midnight India time.
  return new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);
}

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
  const limit = Number(process.env.DAILY_MESSAGE_LIMIT || 40);
  const { data: used, error: usageErr } = await admin.rpc('bump_usage', { p_user: profile.id, p_day: todayIST() });
  if (usageErr) return NextResponse.json({ error: 'The tutor is unavailable right now. Try again shortly.' }, { status: 500 });
  if (Number(used) > limit) {
    return NextResponse.json(
      { error: `You have used today's ${limit} tutor messages. They reset at midnight. Your mentor can also help in your weekly review.`, remaining: 0 },
      { status: 429 }
    );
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
    .order('created_at', { ascending: false })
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

  let reply: string;
  try {
    reply = await generateReply(system, [...history, { role: 'user', content: message }]);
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

  return NextResponse.json({ reply, remaining: Math.max(0, limit - Number(used)) });
}
