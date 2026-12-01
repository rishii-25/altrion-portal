import { NextResponse, type NextRequest } from 'next/server';
import { getProject } from '@/content/projects';
import { summarize, type ProgressRow } from '@/lib/progress';
import { createSupabaseAdmin } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

const INACTIVE_DAYS = 3;

/**
 * Daily monitor, run by Vercel Cron (see vercel.json).
 * Students inactive for 3+ days get a dashboard nudge and their mentor gets a flag.
 */
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }

  const admin = createSupabaseAdmin();
  const cutoff = new Date(Date.now() - INACTIVE_DAYS * 86400000).toISOString();
  const { data: students } = await admin
    .from('profiles')
    .select('id, full_name, project_id, last_active_at')
    .eq('role', 'student')
    .not('project_id', 'is', null)
    .lt('last_active_at', cutoff);

  let flagged = 0;
  for (const s of students ?? []) {
    const project = getProject(s.project_id);
    if (!project) continue;
    const { data: rows } = await admin.from('progress').select('*').eq('user_id', s.id).eq('project_id', project.id);
    const sum = summarize((rows as ProgressRow[]) ?? []);
    if (sum.current >= 4) continue; // everything submitted, nothing to chase

    const { data: open } = await admin
      .from('flags')
      .select('id')
      .eq('user_id', s.id)
      .eq('kind', 'inactive')
      .eq('resolved', false)
      .maybeSingle();
    if (open) continue;

    const days = Math.floor((Date.now() - new Date(s.last_active_at).getTime()) / 86400000);
    const title = project.milestones[sum.current].title;
    await admin.from('flags').insert({
      user_id: s.id,
      kind: 'inactive',
      milestone_index: sum.current,
      detail: `No activity for ${days} days, on Week ${sum.current + 1}: ${title}.`,
    });
    await admin.from('nudges').insert({
      user_id: s.id,
      message: `It's been ${days} days. Pick up "${title}" with one small task today. If you're stuck, ask the tutor where to start.`,
    });
    flagged++;
  }

  return NextResponse.json({ checked: students?.length ?? 0, flagged });
}
