import { NextResponse } from 'next/server';
import { getProject } from '@/content/projects';
import { reviewProgress, runReviewBacklog } from '@/lib/review';
import { getProfile } from '@/lib/session';
import { createSupabaseAdmin } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

/** Called by the submit form right after a student submits: runs the AI review for their latest submission. */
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
    .is('ai_reviewed_at', null)
    .order('submitted_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!row) return NextResponse.json({ outcome: 'skipped', message: 'Nothing waiting for review.' });
  const t0 = Date.now();
  const result = await reviewProgress(row.id);
  // Spare time: help clear one submission that is still waiting for the AI.
  if (Date.now() - t0 < 25000) await runReviewBacklog(20000, 1, row.id).catch(() => 0);
  return NextResponse.json(result);
}
