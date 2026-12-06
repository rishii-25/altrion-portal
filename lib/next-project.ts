// "Build your next project": after finishing a project (all 4 weeks approved and the certificate claimed),
// a student pays a small fee by UPI, sends the UTR, and an admin unlocks a fresh project for them.
import { getProject, TRACKS, type TrackId } from '@/content/projects';
import { getCertificateForUser } from './certificates';
import { notifyNextProjectApproved } from './mail';
import { loadProgress } from './progress';
import type { Profile } from './session';
import { createSupabaseAdmin } from './supabase/server';

export const NEXT_PRICE = () => Number(process.env.NEXT_PROJECT_PRICE || 49);
/** UPI ID the QR pays (same as public/next-project-qr.jpg). Used for the "Pay with a UPI app" button on phones. */
const UPI_ID = () => process.env.NEXT_PROJECT_UPI || '9030944789-2@ibl';
const UPI_NAME = () => process.env.NEXT_PROJECT_UPI_NAME || 'THAMMISETTY RISHIK';
export const upiLink = (amount: number) =>
  `upi://pay?pa=${encodeURIComponent(UPI_ID())}&pn=${encodeURIComponent(UPI_NAME())}&am=${amount}&cu=INR&tn=${encodeURIComponent('Altrion next project')}`;
/** Tracks a student can ask for (EV stays invite-only: an admin can still assign it). */
export const PUBLIC_TRACKS: TrackId[] = ['ml', 'vlsi', 'robotics', 'embedded'];

export type Unlock = {
  id: number;
  user_id: string;
  email: string;
  full_name: string | null;
  utr: string | null;
  payer_name: string | null;
  requested_track: string | null;
  track: string | null;
  completed_project: string | null;
  round: number | null;
  status: 'pending' | 'approved' | 'rejected';
  note: string | null;
  created_at: string;
  decided_at: string | null;
};

/** Everything the payment section needs, built on the server. */
export function payProps(profile: Profile, rejected?: Unlock | null) {
  const tracks = [...new Set<string>([profile.track ?? '', ...PUBLIC_TRACKS])].filter((t) => t in TRACKS).map((id) => ({ id, name: TRACKS[id as TrackId].name }));
  return {
    price: NEXT_PRICE(),
    upi: upiLink(NEXT_PRICE()),
    tracks,
    current: profile.track ?? 'vlsi',
    rejected: rejected ? { utr: rejected.utr, note: rejected.note } : null,
  };
}

/** Where the student stands: can they ask for a next project, and is a request already waiting? */
export async function nextProjectState(profile: Profile) {
  const project = getProject(profile.project_id);
  const [progress, cert, reqs] = await Promise.all([
    project ? loadProgress(profile.id, project.id) : Promise.resolve(null),
    project ? getCertificateForUser(profile.id, project.id) : Promise.resolve(null),
    createSupabaseAdmin().from('project_unlocks').select('*').eq('user_id', profile.id).order('created_at', { ascending: false }).limit(5),
  ]);
  const list = (reqs.data ?? []) as Unlock[];
  // Only requests made for the project they have now (older rounds don't count).
  const mine = list.filter((r) => r.completed_project === profile.project_id);
  return {
    project,
    complete: Boolean(progress?.complete),
    claimed: Boolean(cert),
    eligible: Boolean(progress?.complete && cert),
    pending: mine.find((r) => r.status === 'pending') ?? null,
    rejected: mine.find((r) => r.status === 'rejected') ?? null,
    tableReady: !reqs.error,
  };
}

/** Project ids this student has already finished (all 4 weeks approved), so they aren't offered again. */
export async function completedProjectIds(userId: string): Promise<string[]> {
  const { data } = await createSupabaseAdmin().from('progress').select('project_id, status').eq('user_id', userId).eq('status', 'approved');
  const count = new Map<string, number>();
  for (const r of data ?? []) count.set(r.project_id, (count.get(r.project_id) ?? 0) + 1);
  return [...count].filter(([, n]) => n >= 4).map(([id]) => id);
}

/**
 * Gives the student a fresh project in `track`: they pick it on the projects page and their own 4 weeks
 * start the day they pick. Their finished project, its certificate and history stay as they are.
 */
export async function unlockNextProject(userId: string, track: string): Promise<{ error?: string; email?: string; name?: string }> {
  if (!(track in TRACKS)) return { error: 'Pick a valid track.' };
  const admin = createSupabaseAdmin();
  const { data: p } = await admin.from('profiles').select('id, email, full_name, round, project_id').eq('id', userId).maybeSingle();
  if (!p) return { error: 'That student hasn’t signed in to the portal yet.' };
  const round = ((p.round as number | null) ?? 1) + 1;
  const { error } = await admin.from('profiles').update({ track, project_id: null, project_started_at: null, round }).eq('id', userId);
  if (error) return { error: /round/.test(error.message) ? 'Run supabase/add-next-project.sql in Supabase first.' : 'Could not update the student. Try again.' };
  // Sign-in copies the track from the approved list, so keep it in step.
  await admin.from('allowlist').update({ track }).eq('email', p.email);
  const name = (p.full_name || '').split(' ')[0] || 'there';
  await admin.from('nudges').insert({
    user_id: userId,
    message: `Your next project is unlocked in ${TRACKS[track as TrackId].name}. Pick it on the projects page: your 4 weeks start the day you pick.`,
  });
  await notifyNextProjectApproved({ to: p.email, studentName: name, trackName: TRACKS[track as TrackId].name });
  return { email: p.email, name };
}
