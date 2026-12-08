'use server';
import { createSupabaseAdmin } from '@/lib/supabase/server';
import { getProfile } from '@/lib/session';
import { BADGES } from '@/lib/badge-defs';

/** Remembers that the student has seen the celebration for these badges, so each one shows only once. */
export async function markBadgesSeen(ids: string[]): Promise<void> {
  const profile = await getProfile();
  if (!profile || profile.badges_seen === undefined) return;
  const valid = new Set(BADGES.map((b) => b.id));
  const seen = Array.from(new Set([...(profile.badges_seen ?? []), ...ids.filter((i) => valid.has(i))]));
  await createSupabaseAdmin().from('profiles').update({ badges_seen: seen }).eq('id', profile.id);
}
