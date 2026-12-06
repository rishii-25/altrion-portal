// Verifiable completion certificates.
// Unlocked once all four weeks are approved; the student then enters the name to print and claims it. Each has a public verify page: /verify/<code>.
import QRCode from 'qrcode';
import { getProject } from '@/content/projects';
import { notifyCertificate, notifyCertificateUnlocked } from './mail';
import { loadProgress } from './progress';
import { startFor } from './schedule';
import { createSupabaseAdmin } from './supabase/server';

export type Certificate = {
  code: string;
  user_id: string;
  full_name: string;
  project_id: string;
  track: string;
  level: string;
  github_url: string | null;
  cohort: string;
  distinction: boolean;
  avg_score: number | null;
  issued_at: string;
  revoked: boolean;
  /** First day of this project's 4 weeks (set for next projects; null = the cohort's start). */
  started_at?: string | null;
};

export const SITE = process.env.NEXT_PUBLIC_SITE_URL || 'https://altrion-portal.vercel.app';
export const COHORT_NAME = process.env.COHORT_NAME || 'Winter Cohort 01';
export const DISTINCTION_SCORE = Number(process.env.DISTINCTION_SCORE || 85);
/** LinkedIn company page id for "Add to profile" (shows the Altrion logo on the certificate). */
const LINKEDIN_ORG_ID = process.env.LINKEDIN_ORG_ID || '144209971';

export const verifyUrl = (code: string) => `${SITE}/verify/${code}`;

function newCode(): string {
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no 0/O/1/I
  let s = '';
  for (let i = 0; i < 6; i++) s += abc[Math.floor(Math.random() * abc.length)];
  return `ALT-${COHORT_NAME.replace(/[^A-Za-z0-9]/g, '').replace(/Cohort/i, '').toUpperCase().slice(0, 6) || 'C'}-${s}`;
}

export function repoRoot(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    const [owner, repo] = u.pathname.split('/').filter(Boolean);
    return owner && repo ? `https://github.com/${owner}/${repo.replace(/\.git$/, '')}` : url;
  } catch {
    return null;
  }
}

export async function getCertificateByCode(code: string): Promise<Certificate | null> {
  const admin = createSupabaseAdmin();
  const { data } = await admin.from('certificates').select('*').eq('code', code.toUpperCase()).maybeSingle();
  return (data as Certificate) ?? null;
}

/** The student's certificate for one project (or their latest one when no project is given). */
export async function getCertificateForUser(userId: string, projectId?: string | null): Promise<Certificate | null> {
  const admin = createSupabaseAdmin();
  let q = admin.from('certificates').select('*').eq('user_id', userId);
  if (projectId) q = q.eq('project_id', projectId);
  const { data } = await q.order('issued_at', { ascending: false }).limit(1).maybeSingle();
  return (data as Certificate) ?? null;
}

/** Every certificate the student has earned, newest first. */
export async function certificatesForUser(userId: string): Promise<Certificate[]> {
  const { data } = await createSupabaseAdmin().from('certificates').select('*').eq('user_id', userId).eq('revoked', false).order('issued_at', { ascending: false });
  return (data as Certificate[]) ?? [];
}

/** Average AI score across the four weeks, and whether it earns "with Distinction". */
export function scoreOf(rows: { ai_score?: number | null }[]) {
  const scores = rows.map((r) => r.ai_score).filter((x): x is number => typeof x === 'number');
  const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null;
  return { avg, distinction: avg !== null && avg >= DISTINCTION_SCORE };
}

/** Tidies the name a student types for their certificate. Returns an error message when it isn't usable. */
export function cleanCertName(raw: string): { name?: string; error?: string } {
  const name = raw.normalize('NFC').replace(/\s+/g, ' ').trim();
  if (name.length < 3) return { error: 'Enter your full name (at least 3 letters).' };
  if (name.length > 60) return { error: 'Keep the name under 60 characters.' };
  if (!/^[\p{L}\p{M}][\p{L}\p{M} .'-]*$/u.test(name)) return { error: 'Use letters, spaces, dots, hyphens or apostrophes only.' };
  return { name };
}

/** Week 4 approved: tell the student their certificate is unlocked and ask them to add their name. */
export async function announceUnlock(userId: string, comment?: string | null) {
  const admin = createSupabaseAdmin();
  const { data: profile } = await admin.from('profiles').select('email, full_name, project_id').eq('id', userId).single();
  const project = getProject(profile?.project_id);
  await admin.from('nudges').insert({
    user_id: userId,
    message: 'All four weeks approved. Your certificate is unlocked: open Certificate, rate the cohort, enter your name and claim it.',
  });
  if (profile?.email && project) {
    await notifyCertificateUnlocked({ to: profile.email, studentName: (profile.full_name || '').split(' ')[0] || 'there', projectTitle: project.title, comment: comment || null });
  }
}

/** Issues the certificate with the name the student entered. Only after all four weeks are approved, and only once. */
export async function issueCertificate(userId: string, fullName: string): Promise<{ cert?: Certificate; error?: string }> {
  const admin = createSupabaseAdmin();
  const { data: profile } = await admin.from('profiles').select('id, email, full_name, project_id, project_started_at, round').eq('id', userId).single();
  const project = getProject(profile?.project_id);
  if (!profile || !project) return { error: 'Choose your project first.' };
  const existing = await getCertificateForUser(userId, project.id);
  if (existing) return { cert: existing };
  const progress = await loadProgress(userId, project.id);
  if (!progress.complete) return { error: 'Complete all four weeks to unlock your certificate.' };

  const { avg, distinction } = scoreOf(progress.rows);
  const final = progress.rows.find((r) => r.milestone_index === 3);

  for (let attempt = 0; attempt < 5; attempt++) {
    const row = {
      code: newCode(),
      user_id: userId,
      full_name: fullName,
      project_id: project.id,
      track: project.track,
      level: project.level,
      github_url: repoRoot(final?.evidence_url),
      cohort: COHORT_NAME,
      distinction,
      avg_score: avg,
      started_at: (profile.round ?? 1) > 1 ? startFor(profile).toISOString() : null,
    };
    let { data, error } = await admin.from('certificates').insert(row).select('*').single();
    // Before supabase/add-next-project.sql is run the started_at column doesn't exist: issue without it.
    if (error && /started_at/.test(error.message || '')) {
      const { started_at: _s, ...plain } = row;
      ({ data, error } = await admin.from('certificates').insert(plain).select('*').single());
    }
    if (!error && data) {
      const cert = data as Certificate;
      await notifyCertificate({ to: profile.email, studentName: fullName.split(' ')[0], projectTitle: project.title, code: cert.code, distinction: cert.distinction });
      return { cert };
    }
    // Unique clash on the student (and project) means another request issued it first.
    if (error?.code === '23505' && /user/.test(error.message)) {
      const again = await getCertificateForUser(userId, project.id);
      return again ? { cert: again } : { error: 'Please refresh the page.' };
    }
    if (error && error.code !== '23505') {
      console.error('certificate insert failed', error);
      return { error: 'Could not issue the certificate right now. Try again in a minute.' };
    }
  }
  return { error: 'Could not issue the certificate right now. Try again in a minute.' };
}

export async function qrSvg(text: string): Promise<string> {
  return QRCode.toString(text, { type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: { dark: '#0B1020', light: '#FFFFFF' } });
}

/** LinkedIn "Add to profile" link for the Licenses & certifications section. */
export function linkedInAddUrl(cert: Certificate, title: string): string {
  const d = new Date(cert.issued_at);
  const p = new URLSearchParams({
    startTask: 'CERTIFICATION_NAME',
    name: title,
    organizationId: LINKEDIN_ORG_ID,
    issueYear: String(d.getFullYear()),
    issueMonth: String(d.getMonth() + 1),
    certUrl: verifyUrl(cert.code),
    certId: cert.code,
  });
  return `https://www.linkedin.com/profile/add?${p.toString()}`;
}

const TRACK_TAG: Record<string, string> = { ml: '#MachineLearning', vlsi: '#VLSI', robotics: '#Robotics', embedded: '#EmbeddedSystems', ev: '#ElectricVehicles' };

/** Ready-to-post LinkedIn text. LinkedIn can't pre-tag a page from a link, so the student types @Altrion themselves. */
export function linkedInPostText(cert: Certificate, projectTitle: string, trackName: string): string {
  return [
    `I've completed ${projectTitle} (${cert.level}, ${trackName} track) in Altrion ${cert.cohort}${cert.distinction ? ', with Distinction' : ''} 🎉`,
    '',
    'Four weeks, four milestones, each built and pushed to GitHub and reviewed by mentors.',
    cert.github_url ? `Project: ${cert.github_url}` : '',
    '',
    `Verify my certificate: ${verifyUrl(cert.code)}`,
    '',
    'Thanks to the Altrion team for the cohort!',
    '',
    `#Altrion ${TRACK_TAG[cert.track] ?? ''} #BTech #EngineeringStudents #Projects`.replace(/\s+/g, ' ').trim(),
  ]
    .filter((l, i, a) => !(l === '' && a[i - 1] === ''))
    .join('\n');
}

/** Opens LinkedIn's post box with the text filled in. */
export function linkedInPostUrl(text: string): string {
  return `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(text)}`;
}

export function linkedInShareUrl(cert: Certificate): string {
  return `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(verifyUrl(cert.code))}`;
}
