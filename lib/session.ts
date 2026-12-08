import { redirect } from 'next/navigation';
import { createSupabaseAdmin, createSupabaseServer } from './supabase/server';
import { bumpStreak } from './streak';

export type Role = 'student' | 'mentor' | 'admin';

export type Profile = {
  id: string;
  email: string;
  full_name: string | null;
  role: Role;
  track: string | null;
  project_id: string | null;
  project_started_at: string | null;
  /** 1 = first project; 2+ = a next project unlocked after finishing the previous one. */
  round?: number | null;
  last_active_at: string | null;
  /** Login streak (supabase/add-streak.sql): days in a row, the best run, and the last India-time day counted. */
  streak_count?: number;
  streak_best?: number;
  streak_day?: string | null;
  /** Badges whose celebration the student has already seen (supabase/add-streak.sql). */
  badges_seen?: string[] | null;
};

/** The signed-in user's profile, or null when nobody is signed in or the profile is missing. */
export async function getProfile(): Promise<Profile | null> {
  const supabase = createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const admin = createSupabaseAdmin();
  const { data } = await admin.from('profiles').select('*').eq('id', user.id).maybeSingle();
  if (!data) return null;
  const profile = data as Profile;
  // Access ends as soon as the admin removes someone from the allowlist.
  const owner = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (profile.email !== owner) {
    const { data: entry } = await admin.from('allowlist').select('email').eq('email', profile.email).maybeSingle();
    if (!entry) return null;
  }
  return profile;
}

/** Use at the top of a page: sends people without access, or with the wrong role, elsewhere. */
export async function requireProfile(roles?: Role[]): Promise<Profile> {
  const profile = await getProfile();
  if (!profile) redirect('/');
  if (roles && !roles.includes(profile.role)) redirect(homeFor(profile));
  try {
    await bumpStreak(profile);
  } catch {
    // The streak is a nice-to-have; never block a page on it.
  }
  return profile;
}

export function homeFor(p: Pick<Profile, 'role' | 'project_id'>): string {
  if (p.role === 'admin') return '/admin';
  if (p.role === 'mentor') return '/mentor';
  return p.project_id ? '/dashboard' : '/onboarding';
}

export function firstName(p: Pick<Profile, 'full_name' | 'email'>): string {
  const n = (p.full_name || '').trim();
  if (n) return n.split(/\s+/)[0];
  return p.email.split('@')[0];
}

export async function touchActivity(userId: string) {
  const admin = createSupabaseAdmin();
  await admin.from('profiles').update({ last_active_at: new Date().toISOString() }).eq('id', userId);
}
