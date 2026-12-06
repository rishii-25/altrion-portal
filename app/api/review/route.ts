import { NextResponse } from 'next/server';
import { getProject } from '@/content/projects';
import { reviewProgress, runReviewBacklog, waitingFilter } from '@/lib/review';
import { getProfile } from '@/lib/session';
import { createSupabaseAdmin } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

/**
 * Runs the AI review for the student's own waiting submission: right after they submit,
 * and again automatically when they open their dashboard/project page while it's still waiting
 * (e.g. Gemini was busy or the first try was cut off). With nothing of their own waiting,
 * it quietly helps clear one other submission from the queue, so the queue never depends on a mentor clicking.
 */
export async function POST() {
  const profile = await getProfile();
  if (!profile || profile.role !== 'student') return NextResponse.json({ error: 'Please sign in again.' }, { status: 401 });
  const project = getProject(profile.project_id);
  if (!project) return NextResponse.json({ error: 'No project.' }, { status: 400 });
  const admin = createSupabaseAdmin();
  const { data: row } = await admin
    .from('progress')
    .select('id')
    .eq('user_id', profile.id)
    .eq('project_id', project.id)
    .eq('status', 'submitted')
    .eq('human_requested', false)
    .or(waitingFilter())
    .order('submitted_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!row) {
    await runReviewBacklog(3000, 1).catch(() => 0);
    return NextResponse.json({ outcome: 'skipped', message: 'Nothing waiting for review.' });
  }
  const result = await reviewProgress(row.id);
  return NextResponse.json(result);
}
