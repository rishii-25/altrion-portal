'use server';
import { revalidatePath } from 'next/cache';
import { checkGeminiKey } from '@/lib/ai';
import { removeOwnKey, saveOwnKey } from '@/lib/own-key';
import { getProfile } from '@/lib/session';

export type KeyState = { ok?: string; error?: string };

export async function saveGeminiKey(_prev: KeyState, form: FormData): Promise<KeyState> {
  const profile = await getProfile();
  if (!profile) return { error: 'Please sign in again.' };
  const key = String(form.get('key') || '').replace(/\s+/g, '');
  if (!key) return { error: 'Paste your key first.' };
  if (!/^[A-Za-z0-9._-]{30,200}$/.test(key)) return { error: 'That doesn’t look like a Gemini API key. Copy the whole key from Google AI Studio and paste it again.' };

  const check = await checkGeminiKey(key);
  if (check === 'invalid') return { error: 'Google says this key isn’t valid. Copy it again from Google AI Studio (use the copy button next to the key).' };
  if (check === 'error') return { error: 'Couldn’t reach Google to check the key. Try again in a minute.' };

  try {
    await saveOwnKey(profile.id, key);
  } catch (e) {
    console.error('save key failed', e);
    return { error: 'Couldn’t save the key right now. Try again in a minute.' };
  }
  revalidatePath('/settings');
  return { ok: 'Connected. The tutor now uses your own key, so you can keep asking beyond the free messages.' };
}

export async function removeGeminiKey() {
  const profile = await getProfile();
  if (!profile) return;
  await removeOwnKey(profile.id);
  revalidatePath('/settings');
}
