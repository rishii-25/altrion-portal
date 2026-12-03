// Students' own Gemini keys for the tutor. Server-only.
import { open, seal } from './secret-box';
import { createSupabaseAdmin } from './supabase/server';

export type KeyStatus = 'ok' | 'invalid' | 'quota';
export type OwnKeyInfo = { last4: string; status: KeyStatus; added_at: string };

/** Free tutor messages per day on Altrion's key. 0 = students must connect their own key to chat. */
export const FREE_MESSAGES = () => Number(process.env.FREE_MESSAGES_PER_DAY || 0);
/** Safety cap per day when a student uses their own key. */
export const OWN_KEY_LIMIT = () => Number(process.env.OWN_KEY_DAILY_LIMIT || 150);

export function todayIST(): string {
  // Daily limits reset at midnight India time.
  return new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);
}

export async function getOwnKeyInfo(userId: string): Promise<OwnKeyInfo | null> {
  const { data } = await createSupabaseAdmin().from('user_keys').select('last4, status, added_at').eq('user_id', userId).maybeSingle();
  return (data as OwnKeyInfo) ?? null;
}

/** True when the student has a key that last worked (or hit only a temporary limit). */
export async function hasWorkingKey(userId: string): Promise<boolean> {
  const info = await getOwnKeyInfo(userId).catch(() => null);
  return Boolean(info && info.status !== 'invalid');
}

export async function getOwnKey(userId: string): Promise<{ key: string; status: KeyStatus } | null> {
  const { data } = await createSupabaseAdmin().from('user_keys').select('enc, status').eq('user_id', userId).maybeSingle();
  if (!data) return null;
  const key = open(data.enc);
  return key ? { key, status: data.status as KeyStatus } : null;
}

export async function saveOwnKey(userId: string, key: string) {
  await createSupabaseAdmin()
    .from('user_keys')
    .upsert({ user_id: userId, provider: 'gemini', enc: seal(key), last4: key.slice(-4), status: 'ok', added_at: new Date().toISOString(), checked_at: new Date().toISOString() });
}

export async function setOwnKeyStatus(userId: string, status: KeyStatus) {
  await createSupabaseAdmin().from('user_keys').update({ status, checked_at: new Date().toISOString() }).eq('user_id', userId);
}

export async function removeOwnKey(userId: string) {
  await createSupabaseAdmin().from('user_keys').delete().eq('user_id', userId);
}

export async function freeUsedToday(userId: string): Promise<number> {
  const { data } = await createSupabaseAdmin().from('usage_daily').select('shared').eq('user_id', userId).eq('day', todayIST()).maybeSingle();
  return Number(data?.shared ?? 0);
}
