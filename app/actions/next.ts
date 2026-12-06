'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { TRACKS, type TrackId } from '@/content/projects';
import { notifyNextProjectRejected, notifyNextProjectRequest } from '@/lib/mail';
import { NEXT_PRICE, nextProjectState, PUBLIC_TRACKS, unlockNextProject } from '@/lib/next-project';
import { getProfile } from '@/lib/session';
import { createSupabaseAdmin } from '@/lib/supabase/server';

export type NextState = { ok?: boolean; error?: string };

/** Student: "I paid, here is my UTR". Saved for an admin to check, and the admins get an email. */
export async function requestNextProject(_prev: NextState, form: FormData): Promise<NextState> {
  const profile = await getProfile();
  if (!profile || profile.role !== 'student') return { error: 'Please sign in again.' };
  const st = await nextProjectState(profile);
  if (!st.tableReady) return { error: 'Next projects aren’t open yet. Please try again later.' };
  if (!st.eligible) return { error: 'Finish your project and claim its certificate first.' };
  if (st.pending) return { ok: true };

  const utr = String(form.get('utr') || '').replace(/\s+/g, '').toUpperCase();
  const payer = String(form.get('payer') || '').replace(/\s+/g, ' ').trim();
  const track = String(form.get('track') || '');
  if (!/^[A-Z0-9]{6,30}$/.test(utr)) return { error: 'Enter the UTR / transaction reference number from your UPI app (letters and numbers only, usually 12 digits).' };
  if (payer.length < 2 || payer.length > 60) return { error: 'Enter the name shown on your UPI / PhonePe account.' };
  const allowed = new Set<string>([...PUBLIC_TRACKS, profile.track ?? '']);
  if (!allowed.has(track)) return { error: 'Pick the track for your next project.' };

  const admin = createSupabaseAdmin();
  const { error } = await admin.from('project_unlocks').insert({
    user_id: profile.id,
    email: profile.email,
    full_name: profile.full_name,
    utr,
    payer_name: payer,
    requested_track: track,
    completed_project: profile.project_id,
    round: (profile.round ?? 1) + 1,
  });
  if (error) {
    if (error.code === '23505') return { error: 'This UTR has already been used. Check the number in your UPI app, or email altrionhq@gmail.com.' };
    console.error('next project request failed', error);
    return { error: 'Couldn’t send your request right now. Try again in a minute.' };
  }
  await notifyNextProjectRequest({
    name: profile.full_name || profile.email,
    email: profile.email,
    utr,
    payer,
    finished: st.project?.title ?? profile.project_id ?? '',
    track: TRACKS[track as TrackId]?.name ?? track,
    price: NEXT_PRICE(),
  });
  revalidatePath('/next-project');
  revalidatePath('/admin/next-projects');
  return { ok: true };
}

async function requireAdmin() {
  const p = await getProfile();
  if (!p || p.role !== 'admin') redirect('/');
  return p;
}

const back = (msg: string) => redirect(`/admin/next-projects?msg=${encodeURIComponent(msg)}`);

/** Admin: payment checked, unlock the next project (track can be changed here). */
export async function approveNextProject(form: FormData) {
  await requireAdmin();
  const id = Number(form.get('id'));
  const track = String(form.get('track') || '');
  const admin = createSupabaseAdmin();
  const { data: req } = await admin.from('project_unlocks').select('*').eq('id', id).maybeSingle();
  if (!req || req.status !== 'pending') back('That request was already handled.');
  const r = await unlockNextProject(req!.user_id, track);
  if (r.error) back(r.error);
  await admin.from('project_unlocks').update({ status: 'approved', track, decided_at: new Date().toISOString() }).eq('id', id);
  revalidatePath('/admin/next-projects');
  back(`Unlocked a next ${TRACKS[track as TrackId]?.name ?? track} project for ${req!.full_name || req!.email}. They’ve been emailed.`);
}

/** Admin: payment not found. The student is emailed and can send the UTR again. */
export async function rejectNextProject(form: FormData) {
  await requireAdmin();
  const id = Number(form.get('id'));
  const reason = String(form.get('reason') || '').trim().slice(0, 300);
  const admin = createSupabaseAdmin();
  const { data: req } = await admin.from('project_unlocks').select('*').eq('id', id).maybeSingle();
  if (!req || req.status !== 'pending') back('That request was already handled.');
  await admin.from('project_unlocks').update({ status: 'rejected', note: reason || null, decided_at: new Date().toISOString() }).eq('id', id);
  await notifyNextProjectRejected({ to: req!.email, studentName: (req!.full_name || '').split(' ')[0] || 'there', reason });
  revalidatePath('/admin/next-projects');
  back(`Rejected ${req!.full_name || req!.email}'s request. They’ve been emailed to send it again.`);
}

/** Admin: give a next project directly by email (paid another way, a prize, a friend…). */
export async function grantNextProject(form: FormData) {
  const me = await requireAdmin();
  const email = String(form.get('email') || '').trim().toLowerCase();
  const track = String(form.get('track') || '');
  const admin = createSupabaseAdmin();
  const { data: p } = await admin.from('profiles').select('id, full_name, project_id, round').eq('email', email).maybeSingle();
  if (!p) back('No student with that email has signed in yet. Ask them to sign in once first.');
  const r = await unlockNextProject(p!.id, track);
  if (r.error) back(r.error);
  await admin.from('project_unlocks').insert({
    user_id: p!.id,
    email,
    full_name: p!.full_name,
    utr: null,
    payer_name: null,
    requested_track: track,
    track,
    completed_project: p!.project_id,
    round: ((p!.round as number | null) ?? 1) + 1,
    status: 'approved',
    note: `Given directly by ${me.email}`,
    decided_at: new Date().toISOString(),
  });
  revalidatePath('/admin/next-projects');
  back(`Unlocked a next ${TRACKS[track as TrackId]?.name ?? track} project for ${p!.full_name || email}. They’ve been emailed.`);
}

