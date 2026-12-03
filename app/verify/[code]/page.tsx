import type { Metadata } from 'next';
import Link from 'next/link';
import CertificateView from '@/components/CertificateView';
import { Logo } from '@/components/Logo';
import { getProject } from '@/content/projects';
import { getCertificateByCode, qrSvg, SITE, verifyUrl } from '@/lib/certificates';

export const dynamic = 'force-dynamic';

const clean = (c: string) => decodeURIComponent(c).trim().toUpperCase().slice(0, 40);

export async function generateMetadata({ params }: { params: { code: string } }): Promise<Metadata> {
  const cert = await getCertificateByCode(clean(params.code));
  if (!cert || cert.revoked) return { title: 'Certificate check · Altrion', metadataBase: new URL(SITE) };
  const project = getProject(cert.project_id);
  const title = `${cert.full_name} completed ${project?.title ?? 'an Altrion project'}${cert.distinction ? ' with Distinction' : ''}`;
  const description = `Verified Altrion ${cert.cohort} certificate ${cert.code}: four reviewed milestones, built and shipped on GitHub.`;
  return { metadataBase: new URL(SITE), title: `${title} · Altrion`, description, twitter: { card: 'summary_large_image' }, openGraph: { title, description, url: verifyUrl(cert.code), siteName: 'Altrion' } };
}

export default async function VerifyPage({ params }: { params: { code: string } }) {
  const code = clean(params.code);
  const cert = await getCertificateByCode(code);
  const project = cert ? getProject(cert.project_id) : null;

  return (
    <div className="verify">
      <header className="verify-top">
        <Link href="https://altrionhq.vercel.app" className="logo" aria-label="Altrion website"><Logo /></Link>
      </header>
      <main className="verify-main">
        {!cert && (
          <section className="card">
            <p className="badge bad">Not found</p>
            <h1 style={{ fontSize: 26, marginTop: 10 }}>No certificate with ID {code}</h1>
            <p className="muted" style={{ marginTop: 8 }}>Check the ID for typos. Questions: altrionhq@gmail.com</p>
          </section>
        )}
        {cert && cert.revoked && (
          <section className="card">
            <p className="badge bad">Revoked</p>
            <h1 style={{ fontSize: 26, marginTop: 10 }}>Certificate {cert.code} is no longer valid</h1>
            <p className="muted" style={{ marginTop: 8 }}>Questions: altrionhq@gmail.com</p>
          </section>
        )}
        {cert && !cert.revoked && (
          <>
            <section className="verify-ok">
              <span className="verify-tick" aria-hidden="true">✓</span>
              <div>
                <p className="verify-ok-t">Verified certificate</p>
                <p>
                  <b>{cert.full_name}</b> completed <b>{project?.title ?? cert.project_id}</b> ({cert.level}) in Altrion {cert.cohort}
                  {cert.distinction ? ', with Distinction' : ''}. All four milestones were submitted on GitHub and reviewed.
                </p>
              </div>
            </section>
            <CertificateView cert={cert} qr={await qrSvg(verifyUrl(cert.code))} />
          </>
        )}
      </main>
    </div>
  );
}
