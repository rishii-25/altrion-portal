import { createSupabaseAdmin } from './supabase/server';
import type { Profile } from './session';

const IST = 5.5 * 3600000;
const DAY = 86400000;

/** India-time calendar day, as YYYY-MM-DD. */
export function istDay(now = Date.now()): string {
  return new Date(now + IST).toISOString().slice(0, 10);
}

/** India-time weekday: Monday = 0 … Sunday = 6. */
export function istWeekday(now = Date.now()): number {
  return (new Date(now + IST).getUTCDay() + 6) % 7;
}

/**
 * Counts today towards a student's login streak, once per India-time day: the day after their last
 * visit continues the streak, a longer gap starts it again at 1, and the best is kept.
 * Does nothing until supabase/add-streak.sql has been run (the columns are then missing).
 */
export async function bumpStreak(p: Profile): Promise<void> {
  if (p.role !== 'student' || p.streak_count === undefined) return;
  const today = istDay();
  if (p.streak_day === today) return;
  const count = p.streak_day === istDay(Date.now() - DAY) ? (p.streak_count ?? 0) + 1 : 1;
  const best = Math.max(p.streak_best ?? 0, count);
  const { error } = await createSupabaseAdmin()
    .from('profiles')
    .update({ streak_count: count, streak_best: best, streak_day: today })
    .eq('id', p.id);
  if (!error) Object.assign(p, { streak_count: count, streak_best: best, streak_day: today });
}
