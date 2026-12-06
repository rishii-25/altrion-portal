import Link from 'next/link';
import { redirect } from 'next/navigation';
import MockInterview from '@/components/MockInterview';
import Shell from '@/components/Shell';
import { interviewPack, type QA } from '@/content/interview';
import { getProject } from '@/content/projects';
import { getCertificateForUser, verifyUrl } from '@/lib/certificates';
import { loadProgress } from '@/lib/progress';
import { requireProfile } from '@/lib/session';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Interview prep · Altrion' };

function QList({ items, start = 1 }: { items: QA[]; start?: number }) {
  return (
    <ol className="iv-qs" start={start}>
      {items.map((x) => (
        <li key={x.q}>
          <p className="iv-q">{x.q}</p>
          {x.tip && <p className="iv-tip">Tip: {x.tip}</p>}
        </li>
      ))}
    </ol>
  );
}

export default async function InterviewPage() {
  const profile = await requireProfile(['student']);
  const project = getProject(profile.project_id);
  if (!project) redirect('/onboarding');
  const [cert, progress] = await Promise.all([getCertificateForUser(profile.id, project.id), loadProgress(profile.id, project.id)]);

  const pack = interviewPack(project, { repo: cert?.github_url, distinction: cert?.distinction, verify: cert ? verifyUrl(cert.code) : undefined });
  const total = pack.project.length + pack.concepts.length + pack.track.length + pack.behaviour.length;

  // Locked: a teaser of what's inside, unlocked by claiming the certificate.
  if (!cert) {
    return (
      <Shell profile={profile} active="/interview">
        <div className="stack" style={{ maxWidth: 980 }}>
          <section className="cert-lock-card iv-lock">
            <span className="cert-lock-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="26" height="26"><rect x="5" y="10.5" width="14" height="10" rx="2.2" fill="currentColor" /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" strokeWidth="2.2" /></svg>
            </span>
            <div className="cert-lock-text">
              <h1 className="cert-lock-title">Claim your certificate to unlock your Interview prep pack</h1>
              <p className="cert-lock-sub">
                Made for <b>{project.title}</b>: your 2-minute project pitch, resume points, {total} interview questions with tips, and a mock-interview prompt you can practise with.
              </p>
            </div>
            <div className="cert-lock-cta">
              <Link className="btn btn-primary" href={progress.complete ? '/certificate' : '/project'}>
                {progress.complete ? 'Claim my certificate' : `Continue my project (${progress.approved}/4)`}
              </Link>
            </div>
          </section>

          <div className="iv-ghost" aria-hidden="true">
            <section className="card"><h2 className="iv-h">Your 2-minute pitch</h2><p className="iv-blur">{pack.pitch}</p></section>
            <section className="card">
              <h2 className="iv-h">Resume points</h2>
              <ul className="iv-bullets">{pack.bullets.map((b) => <li key={b} className="iv-blur">{b}</li>)}</ul>
            </section>
            <section className="card">
              <h2 className="iv-h">Questions about your project ({pack.project.length})</h2>
              <p className="iv-q">1. {pack.project[0].q}</p>
              <p className="iv-blur">{pack.project.slice(1, 4).map((x) => x.q).join(' ')}</p>
            </section>
          </div>
        </div>
      </Shell>
    );
  }

  return (
    <Shell profile={profile} active="/interview">
      <div className="stack" style={{ maxWidth: 980 }}>
        <section className="card iv-hero">
          <p className="claim-badge">Unlocked</p>
          <h1 style={{ fontSize: 'clamp(26px,3vw,34px)', marginTop: 8 }}>Interview prep: {project.title}</h1>
          <p className="muted" style={{ marginTop: 6 }}>
            Interviewers pick a project from your resume and go deep. Read this, practise out loud, and you’ll walk in confident. {total} questions below, built from what you actually did.
          </p>
          <nav className="faq-toc" aria-label="Sections">
            <a href="#pitch">Pitch</a><a href="#resume">Resume</a><a href="#project-q">Project questions</a><a href="#concepts">Concepts</a><a href="#track">Track basics</a><a href="#behaviour">About you</a><a href="#flow">The interview</a><a href="#practice">Practise</a>
          </nav>
        </section>

        <section id="pitch" className="card">
          <h2 className="iv-h">Your 2-minute pitch</h2>
          <p className="iv-pitch">“{pack.pitch}”</p>
          <p className="small muted">Make it yours: add the hardest problem you solved and one number from your results. What you did each week:</p>
          <ul className="iv-built">
            {pack.built.map((b) => <li key={b.week}><b>{b.week}</b> · {b.what}</li>)}
          </ul>
        </section>

        <section id="resume" className="card">
          <h2 className="iv-h">Points for your resume</h2>
          <p className="small muted">Put this under “Projects”: title line <b>{project.title} | {project.tools.slice(0, 3).join(', ')} | GitHub link</b>, then 2–4 of these bullets. Edit them to match exactly what you did.</p>
          <ul className="iv-bullets">{pack.bullets.map((b) => <li key={b}>{b}</li>)}</ul>
          <p className="alert info" style={{ marginTop: 10 }}>Add one number: {pack.metricHint}. A bullet with a measured result stands out far more than a list of tools.</p>
        </section>

        <section id="project-q" className="card">
          <h2 className="iv-h">Questions about your project</h2>
          <QList items={pack.project} />
        </section>

        <section id="concepts" className="card">
          <h2 className="iv-h">Concept questions from your weeks</h2>
          <QList items={pack.concepts} />
        </section>

        <section id="track" className="card">
          <h2 className="iv-h">Track basics they often ask</h2>
          <QList items={pack.track} />
        </section>

        <section id="behaviour" className="card">
          <h2 className="iv-h">About you and how you work</h2>
          <QList items={pack.behaviour} />
        </section>

        <section id="flow" className="card">
          <h2 className="iv-h">What a project interview usually looks like</h2>
          <ol className="iv-flow">
            {pack.flow.map((f) => <li key={f.step}><b>{f.step}</b><span className="muted">{f.what}</span></li>)}
          </ol>
          <ul className="hw-tips" style={{ marginTop: 10 }}>
            <li>Keep your GitHub repo and demo video ready to share on screen.</li>
            <li>It’s fine to say “I don’t know, but here’s how I’d find out.” Guessing confidently is worse.</li>
            <li>Be honest about AI help; explaining how you checked it shows maturity.</li>
          </ul>
        </section>

        <section id="practice" className="card">
          <h2 className="iv-h">Practise with a mock interview</h2>
          <MockInterview prompt={pack.mockPrompt} />
        </section>
      </div>
    </Shell>
  );
}
