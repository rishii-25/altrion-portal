'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { getProject } from '@/content/projects';
import { getProfile, type Role } from '@/lib/session';
import { createSupabaseAdmin } from '@/lib/supabase/server';

async function requireStaff(roles: Role[] = ['mentor', 'admin']) {
  const p = await getProfile();
  if (!p || !roles.includes(p.role)) redirect('/');
  return p;
}

/** Mentor approves a milestone or sends it back with a comment. */
export async function reviewMilestone(form: FormData) {
  const me = await requireStaff();
  const id = Number(form.get('id'));
  const decision = String(form.get('decision'));
  const comment = String(form.get('comment') || '').trim().slice(0, 1000);
  if (!['approved', 'changes_requested'].includes(decision)) return;
  if (decision === 'changes_requested' && !comment) return;

  const admin = createSupabaseAdmin();
  const { data: row } = await admin
    .from('progress')
    .update({ status: decision, mentor_comment: comment || null, reviewed_at: new Date().toISOString(), reviewed_by: me.id })
    .eq('id', id)
    .select('user_id, project_id, milestone_index')
    .single();

  if (row) {
    const project = getProject(row.project_id);
    const title = project?.milestones[row.milestone_index]?.title ?? `Week ${row.milestone_index + 1}`;
    await admin.from('nudges').insert({
      user_id: row.user_id,
      message:
        decision === 'approved'
          ? `Your mentor approved "${title}". Great work!`
          : `Your mentor asked for changes on "${title}": ${comment}`,
    });
  }
  revalidatePath('/mentor');
}

export async function resolveFlag(form: FormData) {
  await requireStaff();
  const admin = createSupabaseAdmin();
  await admin.from('flags').update({ resolved: true }).eq('id', Number(form.get('id')));
  revalidatePath('/mentor');
}

const TRACK_IDS = ['ml', 'vlsi', 'robotics', 'embedded'];
const ROLES = ['student', 'mentor', 'admin'];

/** Admin approves an email and sets its role and track. Updates the profile too if they have signed in before. */
export async function saveAllowlist(form: FormData) {
  await requireStaff(['admin']);
  const email = String(form.get('email') || '').trim().toLowerCase();
  const full_name = String(form.get('full_name') || '').trim() || null;
  const role = String(form.get('role') || 'student');
  const trackRaw = String(form.get('track') || '');
  const track = TRACK_IDS.includes(trackRaw) ? trackRaw : null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !ROLES.includes(role)) redirect('/admin?error=invalid');
  if (role === 'student' && !track) redirect('/admin?error=track');

  const admin = createSupabaseAdmin();
  await admin.from('allowlist').upsert({ email, full_name, role, track }, { onConflict: 'email' });
  const update: Record<string, unknown> = { role, track };
  if (full_name) update.full_name = full_name;
  await admin.from('profiles').update(update).eq('email', email);
  revalidatePath('/admin');
  redirect('/admin?saved=1');
}

export async function removeAllowlist(form: FormData) {
  const me = await requireStaff(['admin']);
  const email = String(form.get('email') || '').trim().toLowerCase();
  if (email === me.email) return;
  const admin = createSupabaseAdmin();
  // Their profile and work stay stored; without an allowlist entry they can no longer use the portal.
  await admin.from('allowlist').delete().eq('email', email);
  revalidatePath('/admin');
}

/** Lets a student pick a different project (their old progress stays stored). */
export async function resetProject(form: FormData) {
  await requireStaff(['admin']);
  const id = String(form.get('user_id'));
  const admin = createSupabaseAdmin();
  await admin.from('profiles').update({ project_id: null, project_started_at: null }).eq('id', id);
  revalidatePath('/admin');
}
