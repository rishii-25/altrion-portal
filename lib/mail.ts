// Email notifications through Gmail (altrionhq@gmail.com) using an app password.
// Server-only. If GMAIL_USER / GMAIL_APP_PASSWORD are not set, emails are skipped silently.
import nodemailer from 'nodemailer';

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

async function send(to: string | string[], subject: string, html: string) {
  const tr = transport();
  const list = (Array.isArray(to) ? to : [to]).map((s) => s.trim()).filter(Boolean);
  if (!tr || !list.length) return;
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
  await send(opts.to, opts.subject, layout(opts.title, `<p style="margin:0 0 8px">Hi ${esc(opts.studentName)},</p>${body}`, { label: 'Open my project', href: `${SITE}/project` }));
}

export async function sendDigest(subject: string, html: string) {
  await send(reviewers(), subject, layout(subject, html, { label: 'Open the progress dashboard', href: `${SITE}/progress` }));
}

export { esc as escapeHtml };
