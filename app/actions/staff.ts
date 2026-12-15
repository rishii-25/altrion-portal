'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { getProject } from '@/content/projects';
import { getProfile, type Role } from '@/lib/session';
import { announceUnlock } from '@/lib/certificates';
import { notifyReview } from '@/lib/mail';
import { runReviewBacklog, studentComment, type AiReview } from '@/lib/review';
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
  const comment = String(form.get('comment') || '').trim().slice(0, 2500);
  await applyDecision(me.id, id, decision, comment);
  revalidatePath('/mentor');
}

/** Reviews page: approve every ticked “Ready to approve” submission, using the AI's feedback as the comment. */
export async function approveSelected(form: FormData) {
  const me = await requireStaff();
  const ids = form.getAll('ids').map(Number).filter(Boolean).slice(0, 40);
  const admin = createSupabaseAdmin();
  const t0 = Date.now();
  for (const id of ids) {
    if (Date.now() - t0 > 45000) break; // stay inside the 60 s limit; the rest stay ticked for the next click
    const { data: row } = await admin.from('progress').select('ai_review, ai_score').eq('id', id).single();
    const ai = row?.ai_review as AiReview | null;
    const comment = ai?.feedback ? studentComment(ai) : 'Approved. Well done!';
    await applyDecision(me.id, id, 'approved', comment);
  }
  revalidatePath('/mentor');
}

/** Reviews page → "Sent back by the AI": a mentor overrules the AI and approves anyway. */
export async function overrideApprove(form: FormData) {
  const me = await requireStaff();
  const id = Number(form.get('id'));
  const note = String(form.get('comment') || '').trim().slice(0, 2500);
  await applyDecision(me.id, id, 'approved', note || 'Approved after a mentor review. Well done!', 'changes_requested');
  revalidatePath('/mentor');
}

async function applyDecision(reviewerId: string, id: number, decision: string, comment: string, from: 'submitted' | 'changes_requested' = 'submitted') {
  if (!['approved', 'changes_requested'].includes(decision)) return;
  if (decision === 'changes_requested' && !comment) return;
  const admin = createSupabaseAdmin();
  // Only decide submissions that are still waiting, so a double click never sends two emails.
  const { data: row } = await admin
    .from('progress')
    .update({ status: decision, mentor_comment: comment || null, reviewed_at: new Date().toISOString(), reviewed_by: reviewerId, reviewed_by_ai: false, human_requested: false })
    .eq('id', id)
    .eq('status', from)
    .select('user_id, project_id, milestone_index')
    .maybeSingle();

  if (row) {
    const project = getProject(row.project_id);
    const title = project?.milestones[row.milestone_index]?.title ?? `Week ${row.milestone_index + 1}`;
    if (decision === 'approved' && row.milestone_index === 3) {
      // Final week: one message, "your certificate is unlocked", instead of the usual review email.
      await announceUnlock(row.user_id, comment || null);
    } else {
      await admin.from('nudges').insert({
        user_id: row.user_id,
        message:
          decision === 'approved'
            ? `Your mentor approved "${title}". Great work! Week ${row.milestone_index + 2} is now unlocked.`
            : `Your mentor asked for changes on "${title}": ${comment}`,
      });
      const { data: student } = await admin.from('profiles').select('email, full_name').eq('id', row.user_id).single();
      if (student?.email) {
        await notifyReview({
          to: student.email,
          studentName: (student.full_name || '').split(' ')[0] || 'there',
          week: row.milestone_index + 1,
          milestoneTitle: title,
          approved: decision === 'approved',
          comment: comment || null,
          nextTitle: row.milestone_index < 3 ? project?.milestones[row.milestone_index + 1]?.title ?? null : null,
        });
      }
    }
  }
}

export async function resolveFlag(form: FormData) {
  await requireStaff();
  const admin = createSupabaseAdmin();
  await admin.from('flags').update({ resolved: true }).eq('id', Number(form.get('id')));
  revalidatePath('/mentor');
}

const TRACK_IDS = ['ml', 'vlsi', 'robotics', 'embedded', 'ev'];
const ROLES = ['student', 'mentor', 'admin'];

/** Admin approves an email and sets its role and track. Updates the profile too if they have signed in before. */
const TRACK_WORDS: [RegExp, string][] = [
  [/machine\s*learning|^ml$/i, 'ml'],
  [/vlsi/i, 'vlsi'],
  [/robotics/i, 'robotics'],
  [/embedded/i, 'embedded'],
  [/electric\s*vehicle|^ev$/i, 'ev'],
];

/**
 * Bulk approve students by pasting rows copied from the Google Form responses sheet.
 * Each row needs an email and a track; the last email in the row is used (the portal Gmail question
 * comes after the auto-collected email). The name is the first plain-text cell.
 */
export async function bulkAllowlist(form: FormData) {
  await requireStaff(['admin']);
  // Either an uploaded CSV file (name, email, track) or rows pasted from the responses sheet.
  const file = form.get('file');
  let text = String(form.get('rows') || '');
  if (file && typeof file !== 'string' && file.size > 0) {
    if (file.size > 2_000_000) redirect('/admin?error=file');
    text = await file.text();
  }
  const rows: { email: string; full_name: string | null; role: string; track: string }[] = [];
  let skipped = 0;
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim()) continue;
    if (!line.includes('@') && /email/i.test(line)) continue; // header row
    const cells = line.split(/\t|,(?=(?:[^"]*"[^"]*")*[^"]*$)/).map((c) => c.trim().replace(/^"|"$/g, ''));
    const emails = cells.filter((c) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c));
    const email = emails[emails.length - 1]?.toLowerCase();
    let track: string | null = null;
    for (const c of cells) {
      const hit = TRACK_WORDS.find(([re]) => re.test(c) && c.length < 40);
      if (hit) { track = hit[1]; break; }
    }
    const name = cells.find(
      (c) => c && !c.includes('@') && !/^[0-9\s/:.,+-]+$/.test(c) && !/^(am|pm)$/i.test(c) && !TRACK_WORDS.some(([re]) => re.test(c)) && c.length <= 60 && !/^https?:/i.test(c)
    ) || null;
    if (!email || !track) { skipped++; continue; }
    rows.push({ email, full_name: name, role: 'student', track });
  }
  const unique = [...new Map(rows.map((r) => [r.email, r])).values()];
  if (unique.length) {
    const admin = createSupabaseAdmin();
    await admin.from('allowlist').upsert(unique, { onConflict: 'email' });
    // Only students who already signed in have a profile to update.
    const { data: existing } = await admin.from('profiles').select('email').in('email', unique.map((r) => r.email));
    const have = new Set((existing ?? []).map((p) => p.email));
    for (const r of unique) if (have.has(r.email)) await admin.from('profiles').update({ role: 'student', track: r.track }).eq('email', r.email);
  }
  revalidatePath('/admin');
  redirect(`/admin?bulk=${unique.length}&skipped=${skipped}`);
}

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

/** Reviews page button: runs the AI on submissions still waiting for it (a few per click). */
export async function runAiReviews() {
  await requireStaff();
  await runReviewBacklog(8000, 3);
  revalidatePath('/mentor');
}

/** Feedback page: hide spam or abuse from the public reviews page (and its average). */
export async function toggleFeedbackHidden(form: FormData) {
  await requireStaff();
  const admin = createSupabaseAdmin();
  let q = admin.from('feedback').update({ hidden: form.get('hidden') === 'true' }).eq('user_id', String(form.get('user_id')));
  if (form.get('project_id')) q = q.eq('project_id', String(form.get('project_id')));
  await q;
  revalidatePath('/feedback');
  revalidatePath('/reviews');
}

/** Admin grants a student extra days to submit weeks whose deadline has passed. */
export async function allowLate(form: FormData) {
  await requireStaff(['admin']);
  const email = String(form.get('email') || '').trim().toLowerCase();
  const days = Math.min(Math.max(Number(form.get('days')) || 0, 1), 30);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) redirect('/admin?error=invalid');
  const until = new Date(Date.now() + days * 86400000).toISOString();
  const admin = createSupabaseAdmin();
  const { data } = await admin.from('profiles').update({ late_until: until }).eq('email', email).select('id');
  revalidatePath('/admin');
  redirect(data && data.length ? `/admin?late=1` : '/admin?error=nostudent');
}
