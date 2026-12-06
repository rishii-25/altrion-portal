// Student feedback and ratings, given once, right before claiming the certificate. Server-only.
import { createSupabaseAdmin } from './supabase/server';

export type Feedback = {
  user_id: string;
  project_id: string;
  track: string;
  rating: number;
  tutor_rating: number;
  review: string;
  improve: string | null;
  public_ok: boolean;
  display_name: string;
  college: string | null;
  hidden: boolean;
  helped_text?: string | null;
  most_useful?: string | null;
  review_rating?: number | null;
  created_at: string;
};

export type PublicReview = Feedback & { code: string | null; distinction: boolean };

export async function getFeedback(userId: string): Promise<Feedback | null> {
  const { data } = await createSupabaseAdmin().from('feedback').select('*').eq('user_id', userId).maybeSingle();
  return (data as Feedback) ?? null;
}

export async function allFeedback(): Promise<Feedback[]> {
  const { data } = await createSupabaseAdmin().from('feedback').select('*').order('created_at', { ascending: false });
  return (data as Feedback[]) ?? [];
}

/** Every rating counts in the average (only spam/abuse that staff hid is left out). Only reviews students allowed are listed. */
export async function publicReviews(): Promise<{ avg: number | null; tutorAvg: number | null; count: number; dist: number[]; reviews: PublicReview[] }> {
  const admin = createSupabaseAdmin();
  const [fb, certs] = await Promise.all([
    admin.from('feedback').select('*').eq('hidden', false).order('created_at', { ascending: false }),
    admin.from('certificates').select('user_id, project_id, code, distinction, revoked'),
  ]);
  const rows = (fb.data as Feedback[]) ?? [];
  const byUser = new Map((certs.data ?? []).filter((c) => !c.revoked).map((c) => [`${c.user_id}:${c.project_id}`, c]));
  const avgOf = (xs: number[]) => (xs.length ? Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 10) / 10 : null);
  const dist = [5, 4, 3, 2, 1].map((n) => rows.filter((r) => r.rating === n).length);
  return {
    avg: avgOf(rows.map((r) => r.rating)),
    tutorAvg: avgOf(rows.map((r) => r.tutor_rating)),
    count: rows.length,
    dist,
    reviews: rows
      .filter((r) => r.public_ok)
      .map((r) => ({ ...r, code: byUser.get(`${r.user_id}:${r.project_id}`)?.code ?? null, distinction: Boolean(byUser.get(`${r.user_id}:${r.project_id}`)?.distinction) })),
  };
}
