import { createSupabaseAdmin } from './supabase/server';
import type { Profile } from './session';

import { BADGES, STREAK_STEPS } from './badge-defs';
export { BADGES, STREAK_STEPS };
export type { BadgeDef, BadgeTier } from './badge-defs';

/** Badge ids the student has earned. Streak badges come from their best streak; week badges from
 *  approved milestones in any of their projects; "Project done" when one project has all four. */
export async function earnedBadges(p: Profile): Promise<string[]> {
  if (p.role !== 'student') return [];
  const best = p.streak_best ?? 0;
  const out: string[] = STREAK_STEPS.filter((n) => best >= n).map((n) => `streak${n}`);
  const { data } = await createSupabaseAdmin()
    .from('progress')
    .select('project_id, milestone_index')
    .eq('user_id', p.id)
    .eq('status', 'approved');
  const rows = (data ?? []) as { project_id: string; milestone_index: number }[];
  for (const w of [0, 1, 2]) if (rows.some((r) => r.milestone_index === w)) out.push(`week${w + 1}`);
  const perProject = new Map<string, number>();
  for (const r of rows) perProject.set(r.project_id, (perProject.get(r.project_id) ?? 0) + 1);
  if ([...perProject.values()].some((n) => n >= 4)) out.push('week4');
  return out;
}

/** The next streak badge still to earn, and how many more days in a row it needs. */
export function nextStreakBadge(streak: number, best: number): { name: string; days: number } | null {
  const n = STREAK_STEPS.find((s) => best < s);
  if (!n) return null;
  return { name: BADGES.find((b) => b.id === `streak${n}`)!.name, days: Math.max(1, n - streak) };
}
