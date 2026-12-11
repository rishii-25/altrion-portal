// Email notifications through Gmail (altrionhq@gmail.com) using an app password.
// Server-only. If GMAIL_USER / GMAIL_APP_PASSWORD are not set, emails are skipped silently.
import nodemailer from 'nodemailer';
import { createSupabaseAdmin } from './supabase/server';

const SITE = process.env.NEXT_PUBLIC_SITE_URL || 'https://altrion-portal.vercel.app';

let cached: { user: string; t: ReturnType<typeof nodemailer.createTransport> } | null = null;
function transport() {
  const user = process.env.GMAIL_USER?.trim();
  const pass = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, '');
  if (!user || !pass) return null;
  // Pooled connection so reminder batches send quickly.
  if (!cached) cached = { user, t: nodemailer.createTransport({ host: 'smtp.gmail.com', port: 465, secure: true, pool: true, maxConnections: 3, auth: { user, pass } }) };
  return cached;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

function layout(title: string, body: string, cta?: { label: string; href: string }) {
  return `<div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;color:#0B1020">
  <div style="background:#0B1A3A;color:#fff;padding:16px 20px;border-radius:10px 10px 0 0;font-weight:700;letter-spacing:.12em">ΛLTRION</div>
  <div style="border:1px solid #E2E6EF;border-top:0;padding:20px;border-radius:0 0 10px 10px">
    <h2 style="margin:0 0 12px;font-size:20px">${esc(title)}</h2>
    ${body}
    ${cta ? `<p style="margin:20px 0 0"><a href="${cta.href}" style="background:#2563EB;color:#fff;padding:11px 18px;border-radius:8px;text-decoration:none;font-weight:600">${esc(cta.label)}</a></p>` : ''}
  </div>
  <p style="color:#6F7896;font-size:12px;margin:12px 4px">Altrion · altrionhq@gmail.com</p>
</div>`;
}

// Gmail allows about 500 emails a day. Reminders stop first, so review and certificate emails still go out.
const MAIL_LIMIT = () => Number(process.env.MAIL_DAILY_LIMIT || 450);
const LOW_LIMIT = () => Number(process.env.MAIL_REMINDER_LIMIT || 300);

/** Counts emails sent today (India time). Returns null if counting isn't available, so mail still goes out. */
async function countEmail(n: number): Promise<number | null> {
  try {
    const day = new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);
    const { data, error } = await createSupabaseAdmin().rpc('bump_email', { p_day: day, p_n: n });
    return error ? null : Number(data);
  } catch {
    return null;
  }
}

async function send(to: string | string[], subject: string, html: string, priority: 'normal' | 'low' = 'normal') {
  const tr = transport();
  const list = (Array.isArray(to) ? to : [to]).map((s) => s.trim()).filter(Boolean);
  if (!tr || !list.length) return;
  const total = await countEmail(list.length);
  if (total !== null && total > (priority === 'low' ? LOW_LIMIT() : MAIL_LIMIT())) {
    console.warn(`email skipped (daily limit): ${subject}`);
    return;
  }
  try {
    await tr.t.sendMail({ from: `Altrion <${tr.user}>`, to: list.join(', '), subject, html });
  } catch (e) {
    // Never block the student's action because an email failed.
    console.error('email failed', e);
  }
}

/** Who reviews submissions: NOTIFY_EMAILS (comma-separated), else ADMIN_EMAIL. */
export function reviewers(): string[] {
  const raw = process.env.NOTIFY_EMAILS || process.env.ADMIN_EMAIL || '';
  return raw.split(',').map((s) => s.trim()).filter(Boolean);
}

export async function notifySubmission(opts: {
  studentName: string;
  studentEmail: string;
  projectTitle: string;
  week: number;
  milestoneTitle: string;
  url: string;
  note: string;
}) {
  const { studentName, studentEmail, projectTitle, week, milestoneTitle, url, note } = opts;
  await send(
    reviewers(),
    `Review needed: ${studentName}, ${projectTitle}, Week ${week}`,
    layout(
      `${studentName} submitted Week ${week}`,
      `<p style="margin:0 0 8px"><b>Project:</b> ${esc(projectTitle)}<br><b>Milestone:</b> ${esc(milestoneTitle)}<br><b>Student:</b> ${esc(studentName)} (${esc(studentEmail)})</p>
       <p style="margin:0 0 8px"><b>GitHub:</b> <a href="${esc(url)}">${esc(url)}</a></p>
       <p style="margin:0;padding:12px;background:#F2F5FB;border-radius:8px"><b>Their note:</b><br>${esc(note).replace(/\n/g, '<br>')}</p>`,
      { label: 'Open review queue', href: `${SITE}/mentor` }
    )
  );
}

export async function notifyReview(opts: {
  to: string;
  studentName: string;
  week: number;
  milestoneTitle: string;
  approved: boolean;
  comment: string | null;
  nextTitle: string | null;
}) {
  const { to, studentName, week, milestoneTitle, approved, comment, nextTitle } = opts;
  const title = approved ? `Week ${week} approved` : `Week ${week} needs a few changes`;
  const body = approved
    ? `<p style="margin:0 0 8px">Hi ${esc(studentName)}, your mentor approved <b>${esc(milestoneTitle)}</b>. Great work!</p>
       ${comment ? `<p style="margin:0 0 8px;padding:12px;background:#F2F5FB;border-radius:8px"><b>Mentor:</b> ${esc(comment)}</p>` : ''}
       <p style="margin:0">${nextTitle ? `Week ${week + 1}, <b>${esc(nextTitle)}</b>, is now unlocked.` : 'All four milestones are approved. Your certificate is ready in the portal.'}</p>`
    : `<p style="margin:0 0 8px">Hi ${esc(studentName)}, your mentor reviewed <b>${esc(milestoneTitle)}</b> and asked for a few changes:</p>
       <p style="margin:0 0 8px;padding:12px;background:#FEF3C7;border-radius:8px">${esc(comment || '')}</p>
       <p style="margin:0">Update your GitHub repo, then resubmit the milestone in the portal.</p>`;
  await send(to, `Altrion: ${title}`, layout(title, body, { label: 'Open the portal', href: `${SITE}/project` }));
}

export async function notifyReminder(opts: { to: string; studentName: string; subject: string; title: string; lines: string[] }) {
  const body = opts.lines.map((l) => `<p style="margin:0 0 8px">${l}</p>`).join('');
  await send(opts.to, opts.subject, layout(opts.title, `<p style="margin:0 0 8px">Hi ${esc(opts.studentName)},</p>${body}`, { label: 'Open my project', href: `${SITE}/project` }), 'low');
}

export async function sendDigest(subject: string, html: string) {
  await send(reviewers(), subject, layout(subject, html, { label: 'Open the progress dashboard', href: `${SITE}/progress` }));
}

export { esc as escapeHtml };

export async function notifyCertificate(opts: { to: string; studentName: string; projectTitle: string; code: string; distinction: boolean }) {
  const verify = `${SITE}/verify/${opts.code}`;
  await send(
    opts.to,
    `Altrion: your certificate is ready${opts.distinction ? ' (with Distinction)' : ''}`,
    layout(
      'Congratulations! Your certificate is ready',
      `<p style="margin:0 0 8px">Hi ${esc(opts.studentName)}, you completed all four milestones of <b>${esc(opts.projectTitle)}</b>${opts.distinction ? ', <b>with Distinction</b>' : ''}.</p>
       <p style="margin:0 0 8px">Certificate ID: <b>${esc(opts.code)}</b><br>Anyone can verify it at <a href="${verify}">${verify}</a></p>
       <p style="margin:0">Open it in the portal to download it as a PDF and add it to your LinkedIn profile in one click.</p>`,
      { label: 'Open my certificate', href: `${SITE}/certificate` }
    )
  );
}

export async function notifyCertificateUnlocked(opts: { to: string; studentName: string; projectTitle: string; comment: string | null }) {
  await send(
    opts.to,
    'Altrion: all 4 weeks approved, claim your certificate',
    layout(
      'Your certificate is unlocked',
      `<p style="margin:0 0 8px">Hi ${esc(opts.studentName)}, your mentor approved your final week of <b>${esc(opts.projectTitle)}</b>. That's all four milestones done.</p>
       ${opts.comment ? `<p style="margin:0 0 8px;padding:10px 12px;background:#F1F5FF;border-radius:8px">${esc(opts.comment).replace(/\n/g, '<br>')}</p>` : ''}
       <p style="margin:0">Open the portal, give a quick rating of the cohort, enter your name exactly as you want it printed, and claim your verifiable certificate.</p>`,
      { label: 'Claim my certificate', href: `${SITE}/certificate` }
    )
  );
}

/** A student paid for their next project: tell the admins to check the UTR and unlock it. */
export async function notifyNextProjectRequest(opts: { name: string; email: string; utr: string; payer: string; finished: string; track: string; price: number }) {
  await send(
    reviewers(),
    `Altrion: next-project payment from ${opts.name}`,
    layout(
      'New next-project request',
      `<p style="margin:0 0 8px"><b>${esc(opts.name)}</b> (${esc(opts.email)}) finished <b>${esc(opts.finished)}</b> and paid ₹${opts.price} for their next project.</p>
       <p style="margin:0 0 8px">UTR / reference: <b>${esc(opts.utr)}</b><br>Name on UPI: <b>${esc(opts.payer)}</b><br>Track they want: <b>${esc(opts.track)}</b></p>
       <p style="margin:0">Check the payment in your UPI app, then approve it in the portal (you can change the track there).</p>`,
      { label: 'Open next-project requests', href: `${SITE}/admin/next-projects` }
    )
  );
}

export async function notifyNextProjectApproved(opts: { to: string; studentName: string; trackName: string }) {
  await send(
    opts.to,
    'Altrion: your next project is unlocked',
    layout(
      'Your next project is unlocked',
      `<p style="margin:0 0 8px">Hi ${esc(opts.studentName)}, your payment is confirmed. You can now pick your next <b>${esc(opts.trackName)}</b> project.</p>
       <p style="margin:0">It works just like your first one: 4 weekly milestones, the AI tutor and reviews, and a new certificate at the end. Your 4 weeks start the day you pick the project.</p>`,
      { label: 'Pick my next project', href: `${SITE}/onboarding` }
    )
  );
}

export async function notifyNextProjectRejected(opts: { to: string; studentName: string; reason: string }) {
  await send(
    opts.to,
    'Altrion: we couldn’t confirm your payment',
    layout(
      'We couldn’t confirm your payment',
      `<p style="margin:0 0 8px">Hi ${esc(opts.studentName)}, we couldn’t match your next-project payment.</p>
       ${opts.reason ? `<p style="margin:0 0 8px;padding:10px 12px;background:#F1F5FF;border-radius:8px">${esc(opts.reason)}</p>` : ''}
       <p style="margin:0">Please check the UTR / reference number in your UPI app and send it again, or reply to this email with a screenshot of the payment.</p>`,
      { label: 'Send it again', href: `${SITE}/next-project` }
    )
  );
}

/** Short note to a student who finished a project but hasn't started another: invite them to do one more before the deadline. */
export async function notifyNextOffer(opts: { to: string; studentName: string; projectTitle: string; deadline: string; price: number }) {
  await send(
    opts.to,
    `You finished ${opts.projectTitle} 🎉 What’s next?`,
    layout(
      'What’s next?',
      `<p style="margin:0 0 8px">Hi ${esc(opts.studentName)},</p>
       <p style="margin:0 0 8px">Congratulations on completing <b>${esc(opts.projectTitle)}</b>! That’s a real project on your resume now.</p>
       <p style="margin:0 0 8px">The cohort runs until <b>${esc(opts.deadline)}</b>, so you still have time to finish another one and earn a second verified certificate. If you felt Altrion was really worth it, you can unlock your next project for just ₹${opts.price} from the portal → Certificate → “Build your next project”.</p>
       <p style="margin:0 0 8px">Want to build something that isn’t in our list? Just reply with your idea, and I’ll work on adding it as a project.</p>
       <p style="margin:0">Rishik</p>`,
      { label: 'Build my next project', href: `${SITE}/certificate` }
    ),
    'low'
  );
}
