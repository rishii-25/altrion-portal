'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { getProject } from '@/content/projects';
import { cleanCertName, issueCertificate } from '@/lib/certificates';
import { checkGitHubLink, wrongLinkReason } from '@/lib/github';
import { notifySubmission } from '@/lib/mail';
import { canSwitchProject, loadProgress } from '@/lib/progress';
import { cohortStart, dueEnd, finalDeadline, fmtDate, startFor, submissionsClosed } from '@/lib/schedule';
import { firstName, getProfile } from '@/lib/session';
import { createSupabaseAdmin } from '@/lib/supabase/server';
import { MOST_USEFUL } from '@/content/feedback-options';

export async function chooseProject(form: FormData) {
  const profile = await getProfile();
  if (!profile || profile.role !== 'student') redirect('/');
  const switching = Boolean(profile.project_id);
  if (switching && !(await canSwitchProject(profile.id, profile.project_id))) redirect('/dashboard');
  const project = getProject(String(form.get('project_id') || ''));
  // Students can only pick a project from the track they were approved for.
  if (!project || project.track !== profile.track) redirect('/onboarding');
  if (project.id === profile.project_id) redirect('/dashboard');
  const admin = createSupabaseAdmin();
  // A next project can't repeat one they already finished.
  if ((profile.round ?? 1) > 1) {
    const { count } = await admin.from('progress').select('id', { count: 'exact', head: true }).eq('user_id', profile.id).eq('project_id', project.id).eq('status', 'approved');
    if ((count ?? 0) >= 4) redirect('/onboarding');
  }
  await admin
    .from('profiles')
    .update({ project_id: project.id, project_started_at: new Date().toISOString(), last_active_at: new Date().toISOString() })
    .eq('id', profile.id);
  await admin.from('nudges').insert({
    user_id: profile.id,
    message: switching
      ? `You switched to ${project.title}. Start Week 1 on the Project page. You can still change until you submit Week 1.`
      : (profile.round ?? 1) > 1
        ? `Your next project, ${project.title}, starts today. Your 4 weeks run from today, and the AI tutor and reviews work just like before.`
      : `Welcome to ${project.title}! First, connect your free Gemini key (tutor panel or Settings, 2 minutes) so the AI tutor can help you. Then start Week 1 on the Project page.`,
  });
  redirect('/dashboard');
}

export type SubmitState = { ok?: string; error?: string; review?: boolean };

export async function submitMilestone(_prev: SubmitState, form: FormData): Promise<SubmitState> {
  const profile = await getProfile();
  if (!profile || profile.role !== 'student') return { error: 'Please sign in again.' };
  const project = getProject(profile.project_id);
  if (!project) return { error: 'Choose your project first.' };

  const own = (profile.round ?? 1) > 1 ? startFor(profile) : undefined;
  if (submissionsClosed(Date.now(), own)) return { error: `Submissions closed on ${fmtDate(finalDeadline(own))}. Work you submitted before then is still being reviewed.` };

  const index = Number(form.get('milestone_index'));
  const url = String(form.get('evidence_url') || '').trim();
  const note = String(form.get('note') || '').trim().slice(0, 1000);

  const progress = await loadProgress(profile.id, project.id);
  if (index !== progress.current || index > 3) return { error: 'You can only submit the milestone you are working on.' };
  // Late rule: once a week's deadline has passed, that week (and everything after it) is locked
  // unless the student already submitted it on time or the admin granted an extension.
  const due = dueEnd(index, own ?? cohortStart());
  const extendedUntil = (profile as { late_until?: string | null }).late_until;
  const extended = Boolean(extendedUntil && new Date(extendedUntil).getTime() > Date.now());
  const triedOnTime = progress.rows.some((r) => r.milestone_index === index);
  if (Date.now() > due.getTime() && !triedOnTime && !extended) {
    return { error: `The Week ${index + 1} deadline (${fmtDate(due)}, 11:59 pm) has passed, so this week is locked. To request an extension, email altrionhq@gmail.com with your name and a short reason.` };
  }
  if (progress.states[index] === 'submitted') return { error: 'This milestone is already waiting for review. You will get an email when your mentor reviews it.' };
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return { error: 'Paste a full link, starting with https://' };
  }
  if (parsed.protocol !== 'https:') return { error: 'The link must start with https://' };
  if (parsed.hostname !== 'github.com' || parsed.pathname.split('/').filter(Boolean).length < 2) {
    return { error: 'Paste the link to your GitHub repository (or a file or commit in it), like https://github.com/your-name/your-project' };
  }
  if (note.length < 20) return { error: 'Add a short note (at least 20 characters) on what you did and what you learned.' };

  // Catch links frozen at an old commit or pointing at another week's folder.
  const wrong = wrongLinkReason(url, index + 1);
  if (wrong) return { error: wrong };

  // Catch private repos, typos and missing folders now, instead of after a review.
  const link = await checkGitHubLink(url);
  if (link.ok === false) return { error: link.message };

  const admin = createSupabaseAdmin();
  const { error } = await admin.from('progress').upsert(
    {
      user_id: profile.id,
      project_id: project.id,
      milestone_index: index,
      status: 'submitted',
      evidence_url: parsed.toString(),
      note,
      mentor_comment: null,
      submitted_at: new Date().toISOString(),
      reviewed_at: null,
      reviewed_by: null,
      ai_verdict: null,
      ai_score: null,
      ai_review: null,
      ai_reviewed_at: null,
      reviewed_by_ai: false,
      human_requested: false,
    },
    { onConflict: 'user_id,project_id,milestone_index' }
  );
  if (error) return { error: 'Could not save your submission. Try again.' };
  await admin.from('profiles').update({ last_active_at: new Date().toISOString() }).eq('id', profile.id);
  await admin.from('flags').update({ resolved: true }).eq('user_id', profile.id).eq('milestone_index', index).eq('resolved', false);
  // Per-submission emails to reviewers are off by default (the daily digest covers them). Set NOTIFY_EACH=on to enable.
  if ((process.env.NOTIFY_EACH || '').toLowerCase() === 'on') await notifySubmission({
    studentName: profile.full_name || firstName(profile),
    studentEmail: profile.email,
    projectTitle: project.title,
    week: index + 1,
    milestoneTitle: project.milestones[index].title,
    url: parsed.toString(),
    note,
  });
  revalidatePath('/project');
  revalidatePath('/dashboard');
  return { ok: `Submitted Week ${index + 1}.`, review: true };
}

/** After an AI review asked for changes, the student can send it to a human mentor instead. */
export async function requestHumanReview(form: FormData) {
  const profile = await getProfile();
  if (!profile || profile.role !== 'student') return;
  const index = Number(form.get('milestone_index'));
  const admin = createSupabaseAdmin();
  await admin
    .from('progress')
    .update({ status: 'submitted', human_requested: true, reviewed_at: null })
    .eq('user_id', profile.id)
    .eq('project_id', profile.project_id)
    .eq('milestone_index', index)
    .eq('status', 'changes_requested')
    .eq('reviewed_by_ai', true);
  revalidatePath('/project');
  revalidatePath('/dashboard');
}

export async function dismissNudge(form: FormData) {
  const profile = await getProfile();
  if (!profile) redirect('/');
  const id = Number(form.get('id'));
  const admin = createSupabaseAdmin();
  await admin.from('nudges').update({ dismissed: true }).eq('id', id).eq('user_id', profile.id);
  revalidatePath('/dashboard');
}

export type ClaimState = { error?: string };

/** Student claims their certificate after all four weeks are approved, with the name they want printed. */
export async function claimCertificate(_prev: ClaimState, form: FormData): Promise<ClaimState> {
  const profile = await getProfile();
  if (!profile || profile.role !== 'student') return { error: 'Please sign in again.' };
  if (form.get('confirm') !== 'yes') return { error: 'Tick the box to confirm the name is correct.' };
  const rating = Number(form.get('rating'));
  const tutorRating = Number(form.get('tutor_rating'));
  if (!(rating >= 1 && rating <= 5)) return { error: 'Pick a star rating for the cohort.' };
  if (!(tutorRating >= 1 && tutorRating <= 5)) return { error: 'Pick a star rating for the AI tutor.' };
  const reviewRating = Number(form.get('review_rating'));
  if (!(reviewRating >= 1 && reviewRating <= 5)) return { error: 'Pick a star rating for the feedback on your submissions.' };
  const helpedText = String(form.get('helped_text') || '').replace(/\s+/g, ' ').trim();
  if (helpedText.length < 20) return { error: 'Tell us in a sentence or two how Altrion helped you (20+ characters).' };
  const mostUseful = String(form.get('most_useful') || '');
  if (!MOST_USEFUL.some((h) => h.id === mostUseful)) return { error: 'Pick the part that helped you the most.' };
  const review = String(form.get('review') || '').replace(/\s+/g, ' ').trim();
  if (review.length < 30) return { error: 'Write at least a couple of sentences on what you built and learned (30+ characters).' };
  const improve = String(form.get('improve') || '').trim().slice(0, 600) || null;
  const college = String(form.get('college') || '').replace(/\s+/g, ' ').trim().slice(0, 80) || null;
  const { name, error } = cleanCertName(String(form.get('full_name') || ''));
  if (!name) return { error };
  const project = getProject(profile.project_id);
  if (!project) return { error: 'Choose your project first.' };

  // Feedback first, so every certificate comes with one. Ratings never change whether the certificate is issued.
  const admin = createSupabaseAdmin();
  const base = {
    user_id: profile.id,
    project_id: project.id,
    track: project.track,
    rating,
    tutor_rating: tutorRating,
    review: review.slice(0, 600),
    improve,
    public_ok: form.get('public_ok') === 'yes',
    display_name: name,
    college,
  };
  // One feedback per project (a next project gets its own). Falls back to one per student until add-next-project.sql is run.
  const save = async (row: Record<string, unknown>) => {
    const r = await admin.from('feedback').upsert(row, { onConflict: 'user_id,project_id' });
    return r.error?.code === '42P10' ? admin.from('feedback').upsert(row) : r;
  };
  let { error: fbErr } = await save({ ...base, helped_text: helpedText.slice(0, 600), most_useful: mostUseful, review_rating: reviewRating });
  // If the new columns aren't added in Supabase yet, still save the core feedback so no certificate is blocked.
  if (fbErr && /column|schema cache/i.test(fbErr.message || '')) {
    console.error('feedback impact columns missing: run supabase/add-feedback-impact.sql', fbErr.message);
    ({ error: fbErr } = await save(base));
  }
  if (fbErr) {
    console.error('feedback save failed', fbErr);
    return { error: 'Couldn’t save your feedback right now. Try again in a minute.' };
  }
  const res = await issueCertificate(profile.id, name);
  if (!res.cert) return { error: res.error || 'Could not issue the certificate.' };
  revalidatePath('/certificate');
  revalidatePath('/dashboard');
  redirect('/certificate?claimed=1');
}

