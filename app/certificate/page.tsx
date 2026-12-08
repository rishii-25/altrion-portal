import Link from 'next/link';
import { redirect } from 'next/navigation';
import CertActions from '@/components/CertActions';
import CertificateView from '@/components/CertificateView';
import { ClaimForm, ClaimProvider, LiveName } from '@/components/ClaimCertificate';
import Shell from '@/components/Shell';
import BadgesCard from '@/components/BadgesCard';
import { getProject, TRACKS } from '@/content/projects';
import {
  COHORT_NAME,
  DISTINCTION_SCORE,
  certificatesForUser,
  getCertificateForUser,
  linkedInAddUrl,
  linkedInPostText,
  linkedInPostUrl,
  qrSvg,
  repoRoot,
  scoreOf,
  verifyUrl,
  type Certificate,
} from '@/lib/certificates';
import { loadProgress, type MilestoneState } from '@/lib/progress';
import { dueDate, finalDeadline, fmtDate, startFor } from '@/lib/schedule';
import { nextProjectState, payProps } from '@/lib/next-project';
import NextProjectCta from '@/components/NextProjectCta';
import { requireProfile } from '@/lib/session';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Certificate · Altrion' };

/** Stands in for the QR code until the certificate exists. */
const LOCK_TILE = `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><rect width="100" height="100" rx="8" fill="#E8EDF7"/><rect x="33" y="46" width="34" height="27" rx="4" fill="#94A3B8"/><path d="M40 46v-8a10 10 0 0 1 20 0v8" fill="none" stroke="#94A3B8" stroke-width="6"/></svg>`;

const STEP_TEXT: Record<MilestoneState, string> = {
  approved: 'Approved',
  submitted: 'In review',
  changes_requested: 'Changes asked',
  current: 'In progress',
  locked: 'Locked',
};

export default async function CertificatePage({ searchParams }: { searchParams: { claimed?: string } }) {
  const profile = await requireProfile(['student']);
  const project = getProject(profile.project_id);
  if (!project) redirect('/onboarding');

  const [progress, cert, allCerts] = await Promise.all([loadProgress(profile.id, project.id), getCertificateForUser(profile.id, project.id), certificatesForUser(profile.id)]);
  const start = startFor(profile);
  const own = (profile.round ?? 1) > 1 ? start : undefined;
  const earlier = allCerts.filter((c) => c.project_id !== project.id);
  const earlierList = earlier.length > 0 && (
    <section className="card noprint" style={{ marginTop: 16 }}>
      <h2 style={{ fontSize: 18 }}>Your earlier certificates</h2>
      <ul style={{ margin: '8px 0 0', paddingLeft: 18 }}>
        {earlier.map((c) => (
          <li key={c.code}><a href={verifyUrl(c.code)}>{getProject(c.project_id)?.title ?? c.project_id}</a> · {c.code}{c.distinction ? ' · with Distinction' : ''}</li>
        ))}
      </ul>
    </section>
  );
  const first = (profile.full_name || '').split(' ')[0];

  // 3. Claimed: the real, verifiable certificate.
  if (cert) {
    const verify = verifyUrl(cert.code);
    const title = `${project.title}: Altrion ${cert.cohort}${cert.distinction ? ' (with Distinction)' : ''}`;
    const postText = linkedInPostText(cert, project.title, TRACKS[project.track]?.name ?? project.track);
    const next = await nextProjectState(profile);
    return (
      <Shell profile={profile} active="/certificate">
        <div className="cert-page">
          <div className="noprint" style={{ marginBottom: 16 }}>
            <h1 style={{ fontSize: 'clamp(24px,3vw,32px)' }}>
              {searchParams.claimed ? `It’s yours, ${cert.full_name.split(' ')[0]}! 🎉` : `Congratulations, ${cert.full_name.split(' ')[0]}!`}
            </h1>
            <p className="muted" style={{ marginTop: 6 }}>
              Anyone, recruiters included, can check it at <a href={verify}>{verify.replace('https://', '')}</a> or by scanning the QR code. We’ve emailed you a copy of the link.
            </p>
          </div>
          <Link className="iv-unlocked noprint" href="/interview">
            <span aria-hidden="true">🎓</span>
            <span><b>Interview prep unlocked.</b> Your pitch, resume points and interview questions for {project.title} are ready.</span>
            <span className="iv-go">Open →</span>
          </Link>
          {next.tableReady && <NextProjectCta className="noprint" pending={next.pending} {...payProps(profile, next.rejected)} />}
          <div style={{ height: 16 }} />
          <CertActions addUrl={linkedInAddUrl(cert, title)} postUrl={linkedInPostUrl(postText)} postText={postText} code={cert.code} />
          <CertificateView cert={cert} qr={await qrSvg(verify)} />
          <p className="noprint small muted" style={{ textAlign: 'center', marginTop: 12 }}>
            “Download PDF” saves your certificate as a landscape PDF, ready to print or share. Name wrong? Email altrionhq@gmail.com with your certificate ID.
          </p>
          <BadgesCard profile={profile} className="noprint" />
          {earlierList}
        </div>
      </Shell>
    );
  }

  const { avg, distinction } = scoreOf(progress.rows);
  const final = progress.rows.find((r) => r.milestone_index === 3);
  const draft: Certificate = {
    code: 'Issued when you claim',
    user_id: profile.id,
    full_name: '',
    project_id: project.id,
    track: project.track,
    level: project.level,
    github_url: progress.complete ? repoRoot(final?.evidence_url) : null,
    cohort: COHORT_NAME,
    distinction: progress.complete && distinction,
    avg_score: avg,
    issued_at: (progress.complete ? new Date() : dueDate(3, start)).toISOString(),
    revoked: false,
    started_at: own ? start.toISOString() : null,
  };

  // 2. Unlocked: all four weeks approved, student enters the name and claims it.
  if (progress.complete) {
    return (
      <Shell profile={profile} active="/certificate">
        <div className="cert-page">
          <ClaimProvider initial={profile.full_name || ''}>
            <section className="card claim-card">
              <p className="claim-badge">Unlocked</p>
              <h1 style={{ fontSize: 'clamp(24px,3vw,32px)', marginTop: 8 }}>You did it{first ? `, ${first}` : ''}. All 4 weeks approved.</h1>
              <p className="muted" style={{ marginTop: 6 }}>
                Last step: rate the cohort and enter your name to claim your certificate.{' '}
                {distinction ? (
                  <>Your average score is {avg}, so it carries <b>with Distinction</b>.</>
                ) : (
                  'It gets a unique ID and a public page anyone can open to verify it.'
                )}
              </p>
              <ClaimForm />
            </section>
            <p className="claim-preview-label">Preview</p>
            <CertificateView cert={draft} qr={LOCK_TILE} draft nameNode={<LiveName fallback="Your name" />} />
          </ClaimProvider>
        </div>
      </Shell>
    );
  }

  // 1. Locked: a faded preview of what they're working towards.
  const next = Math.min(progress.current, 3);
  const nextState = progress.states[next];
  const cta =
    nextState === 'submitted'
      ? { label: `Week ${next + 1} is in review`, href: '/project' }
      : nextState === 'changes_requested'
        ? { label: `Fix Week ${next + 1} and resubmit`, href: '/project' }
        : { label: progress.approved === 0 ? 'Start Week 1' : `Continue Week ${next + 1}`, href: '/project' };

  return (
    <Shell profile={profile} active="/certificate">
      <div className="cert-page">
        <section className="cert-lock-card" aria-labelledby="lock-title">
          <span className="cert-lock-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="26" height="26"><rect x="5" y="10.5" width="14" height="10" rx="2.2" fill="currentColor" /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" strokeWidth="2.2" /></svg>
          </span>
          <div className="cert-lock-text">
            <h1 id="lock-title" className="cert-lock-title">Complete all 4 weeks to unlock your certificate</h1>
            <p className="cert-lock-sub">
              {progress.approved} of 4 weeks approved. Once Week 4 is approved, you’ll enter your name and claim this certificate for <b>{project.title}</b>, and unlock your <b>Interview prep pack</b>.
            </p>
            <ol className="cert-lock-steps">
              {project.milestones.map((m, i) => (
                <li key={i} className={`s-${progress.states[i]}`}>
                  <span className="cert-lock-bar" />
                  <b>Week {i + 1}</b>
                  <span>{STEP_TEXT[progress.states[i]]}</span>
                </li>
              ))}
            </ol>
          </div>
          <div className="cert-lock-cta">
            <Link className={nextState === 'submitted' ? 'btn btn-line' : 'btn btn-primary'} href={cta.href}>{cta.label}</Link>
            <p className="cert-lock-hint">Average score {DISTINCTION_SCORE}+ earns “with Distinction”. Final deadline: {fmtDate(finalDeadline(own))}.</p>
          </div>
        </section>
        <div className="cert-ghost" aria-hidden="true">
          <span className="cert-ghost-tag">Locked preview</span>
          <CertificateView cert={draft} qr={LOCK_TILE} draft nameNode="Your name here" />
        </div>
        <BadgesCard profile={profile} />
        {earlierList}
      </div>
    </Shell>
  );
}
