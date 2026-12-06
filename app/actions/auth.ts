'use server';
import { headers } from 'next/headers';
import { createSupabaseAdmin, createSupabaseServer } from '@/lib/supabase/server';

export type LoginState = { ok?: string; error?: string };

export async function isApproved(email: string): Promise<boolean> {
  const e = email.trim().toLowerCase();
  if (process.env.ADMIN_EMAIL && e === process.env.ADMIN_EMAIL.trim().toLowerCase()) return true;
  const admin = createSupabaseAdmin();
  const { data } = await admin.from('allowlist').select('email').eq('email', e).maybeSingle();
  return Boolean(data);
}

function siteOrigin(): string {
  const h = headers();
  return process.env.NEXT_PUBLIC_SITE_URL || h.get('origin') || `https://${h.get('host')}`;
}

/** Sends a one-time sign-in link, but only to approved emails. */
export async function sendLoginLink(_prev: LoginState, form: FormData): Promise<LoginState> {
  const email = String(form.get('email') || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: 'Enter a valid email address.' };
  if (!(await isApproved(email))) {
    return { error: 'This email is not on the Winter Cohort 01 list. Sign in with the Gmail you registered with, or email altrionhq@gmail.com with your name and registered email.' };
  }
  const supabase = createSupabaseServer();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: `${siteOrigin()}/auth/callback`, shouldCreateUser: true },
  });
  if (error) return { error: 'We could not send the link right now. Try again in a minute.' };
  return { ok: `Check ${email} for your sign-in link. It works once and expires in an hour.` };
}
