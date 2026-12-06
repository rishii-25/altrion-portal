import type { ReactNode } from 'react';
import { Mark } from './Logo';
import { getProject, TRACKS, type TrackId } from '@/content/projects';
import { verifyUrl, type Certificate } from '@/lib/certificates';
import { cohortStart, dueDate } from '@/lib/schedule';

const fmt = (d: Date) => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' });

/** Round issuer seal: the organisation issues the certificate, no personal signature needed. */
function Seal({ size = 92, light = false }: { size?: number; light?: boolean }) {
  const ink = light ? '#BFDBFE' : '#1E3A8A';
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" role="img" aria-label="Altrion verified seal">
      <defs>
        <path id="seal-ring" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" />
      </defs>
      <circle cx="60" cy="60" r="57" fill="none" stroke={ink} strokeWidth="2" />
      <circle cx="60" cy="60" r="34" fill="none" stroke={ink} strokeWidth="1" />
      <text fontSize="10.5" fontWeight="700" fill={ink}>
        <textPath href="#seal-ring" textLength="268" lengthAdjust="spacing">ALTRION · VERIFIED COMPLETION ·</textPath>
      </text>
      <g transform="translate(41,40) scale(.38)">
        <polygon points="6,92 40,8 50,8 50,38 28,92" fill={light ? '#93C5FD' : '#3B82F6'} />
        <polygon points="50,8 60,8 94,92 72,92 50,38" fill={light ? '#FFFFFF' : '#1E3A8A'} />
      </g>
    </svg>
  );
}

/** Optional personal signature (CERT_SIGNER + CERT_SIGNER_ROLE); otherwise the seal stands alone. */
function Signer() {
  const name = process.env.CERT_SIGNER;
  if (!name) return null;
  return (
    <div className="certx-sign">
      <p className="certx-signature">{name}</p>
      <p className="certx-label">{process.env.CERT_SIGNER_ROLE || 'Altrion'}</p>
    </div>
  );
}

/** The printable certificate. Default is the navy side-panel design; CERT_DESIGN=clean for the white one. */
export default function CertificateView({ cert, qr, design, nameNode, draft = false }: { cert: Certificate; qr: string; design?: string; nameNode?: ReactNode; draft?: boolean }) {
  const project = getProject(cert.project_id);
  const track = TRACKS[cert.track as TrackId]?.name ?? cert.track;
  const url = verifyUrl(cert.code);
  const style = (design || process.env.CERT_DESIGN || 'panel').toLowerCase();
  const start = cert.started_at ? new Date(cert.started_at) : cohortStart();
  const dates = `${fmt(start)} to ${fmt(dueDate(3, start))}`;
  const title = project?.title ?? cert.project_id;

  if (style === 'panel') {
    return (
      <article className="certp" aria-label={`Certificate for ${cert.full_name}`}>
        <aside className="certp-side">
          <span className="certp-logo">
            <Mark size={30} />
            <span>ΛLTRION</span>
          </span>
          <p className="certp-cohort">
            {cert.cohort}
            <span>{dates}</span>
          </p>
          <div className="certp-verify">
            <span className="certp-qr" dangerouslySetInnerHTML={{ __html: qr }} />
            <p>{draft ? 'Your QR code and verify link appear after you claim' : 'Scan or visit to verify'}</p>
            {!draft && <a href={url}>{url.replace('https://', '')}</a>}
          </div>
          <p className="certp-id">
            Certificate ID
            <b>{cert.code}</b>
          </p>
        </aside>
        <div className="certp-main">
          <p className="certp-kind">Certificate of Completion</p>
          {cert.distinction && <p className="certp-dist">with Distinction</p>}
          <p className="certp-small">Awarded to</p>
          <h1 className="certp-name">{nameNode ?? cert.full_name}</h1>
          <p className="certp-small">for building and shipping</p>
          <h2 className="certp-project">{title}</h2>
          <p className="certp-meta">
            {track} track, {cert.level} level
          </p>
          {project && (
            <ol className="certp-path">
              {project.milestones.map((m, i) => (
                <li key={i}>
                  <span className="certp-dot" aria-hidden="true">{i + 1}</span>
                  {m.title}
                </li>
              ))}
            </ol>
          )}
          <p className="certp-note">
            Four weekly milestones, each submitted on GitHub and reviewed by Altrion mentors.
            {cert.github_url && (
              <>
                {' '}Repository: <a href={cert.github_url}>{cert.github_url.replace('https://', '')}</a>
              </>
            )}
          </p>
          <footer className="certp-foot">
            <div>
              <p className="certx-label">Issued on</p>
              <p className="certp-date">{fmt(new Date(cert.issued_at))}</p>
            </div>
            <Signer />
            <Seal size={96} />
          </footer>
        </div>
      </article>
    );
  }

  return (
    <article className="certx" aria-label={`Certificate for ${cert.full_name}`}>
      <div className="certx-band" aria-hidden="true" />
      <header className="certx-top">
        <span className="certx-logo">
          <Mark dark={false} size={34} />
          <span>ΛLTRION</span>
        </span>
        <span className="certx-id">Certificate ID <b>{cert.code}</b></span>
      </header>

      <p className="certx-kind">
        Certificate of completion
        {cert.distinction && <span className="certx-dist">with Distinction</span>}
      </p>
      <p className="certx-small">This certifies that</p>
      <h1 className="certx-name">{nameNode ?? cert.full_name}</h1>
      <p className="certx-small">has built and shipped the project</p>
      <h2 className="certx-project">{title}</h2>
      <p className="certx-meta">
        {track} track · {cert.level} · Altrion {cert.cohort}, {dates}
      </p>

      {project && (
        <ol className="certx-weeks">
          {project.milestones.map((m, i) => (
            <li key={i}>
              <span>Week {i + 1}</span>
              {m.title}
            </li>
          ))}
        </ol>
      )}
      <p className="certx-review">Four weekly milestones, each submitted on GitHub and reviewed by Altrion mentors.</p>
      {cert.github_url && (
        <p className="certx-repo">
          Project repository: <a href={cert.github_url}>{cert.github_url.replace('https://', '')}</a>
        </p>
      )}

      <footer className="certx-foot">
        <div>
          <p className="certx-label">Issued</p>
          <p>{fmt(new Date(cert.issued_at))}</p>
        </div>
        <div className="certx-sealwrap">
          <Signer />
          <Seal size={84} />
        </div>
        <div className="certx-verify">
          <span className="certx-qr" dangerouslySetInnerHTML={{ __html: qr }} />
          <p className="certx-label">
            {draft ? 'Verify link appears after you claim' : <>Verify at<br /><a href={url}>{url.replace('https://', '')}</a></>}
          </p>
        </div>
      </footer>
    </article>
  );
}
