import { ImageResponse } from 'next/og';
import { getProject, TRACKS, type TrackId } from '@/content/projects';
import { getCertificateByCode, qrSvg, verifyUrl } from '@/lib/certificates';
import { OG_FONTS } from '@/lib/og-fonts';
import { cohortStart, dueDate } from '@/lib/schedule';

// The picture LinkedIn shows when someone posts their verify link: the same certificate, drawn at 1200×630.
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = 'Altrion certificate of completion';

const fmt = (d: Date) => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' });

const Mark = ({ s, light }: { s: number; light?: boolean }) => (
  <svg width={s} height={s} viewBox="0 0 100 100">
    <polygon points="6,92 40,8 50,8 50,38 28,92" fill={light ? '#3B82F6' : '#93C5FD'} />
    <polygon points="50,8 60,8 94,92 72,92 50,38" fill={light ? '#1E3A8A' : '#2563EB'} />
    <polygon points="50,60 58,70 50,80 42,70" fill={light ? '#0B1020' : '#FFFFFF'} />
  </svg>
);

export default async function Image({ params }: { params: { code: string } }) {
  const code = decodeURIComponent(params.code).trim().toUpperCase().slice(0, 40);
  const cert = await getCertificateByCode(code).catch(() => null);

  if (!cert || cert.revoked) {
    return new ImageResponse(
      (
        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, background: '#0B1A3A', color: '#fff', fontFamily: 'Sora', fontSize: 44, fontWeight: 700 }}>
          <Mark s={70} />
          ALTRION
        </div>
      ),
      { ...size, fonts: OG_FONTS }
    );
  }

  const project = getProject(cert.project_id);
  const track = TRACKS[cert.track as TrackId]?.name ?? cert.track;
  const url = verifyUrl(cert.code);
  const qr = `data:image/svg+xml;base64,${Buffer.from(await qrSvg(url)).toString('base64')}`;
  const nameSize = cert.full_name.length > 24 ? 46 : cert.full_name.length > 18 ? 54 : 60;

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: '#FFFFFF', fontFamily: 'Sora', color: '#0B1020' }}>
        {/* navy side panel */}
        <div style={{ width: 380, height: '100%', display: 'flex', flexDirection: 'column', padding: '44px 36px', background: 'linear-gradient(160deg,#1E3A8A 0%,#0B1A3A 70%)', color: '#fff' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Mark s={40} />
            <div style={{ fontSize: 24, fontWeight: 700, letterSpacing: 5 }}>ALTRION</div>
          </div>
          <div style={{ fontSize: 28, fontWeight: 700, marginTop: 34 }}>{cert.cohort}</div>
          <div style={{ fontSize: 17, color: '#BFDBFE', marginTop: 8 }}>{`${fmt(cohortStart())} to ${fmt(dueDate(3))}`}</div>
          <div style={{ display: 'flex', flexDirection: 'column', marginTop: 'auto' }}>
            <div style={{ display: 'flex', width: 132, height: 132, background: '#fff', borderRadius: 10, padding: 9 }}>
              <img src={qr} width={114} height={114} />
            </div>
            <div style={{ fontSize: 15, color: '#BFDBFE', marginTop: 12 }}>Scan or visit to verify</div>
            <div style={{ fontSize: 14, color: '#BFDBFE', marginTop: 26 }}>Certificate ID</div>
            <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: 1, marginTop: 4 }}>{cert.code}</div>
          </div>
        </div>

        {/* white sheet */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '46px 54px 40px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ fontSize: 36, fontWeight: 800, color: '#1E3A8A', letterSpacing: -1 }}>Certificate of Completion</div>
          </div>
          {cert.distinction && (
            <div style={{ display: 'flex', alignSelf: 'flex-start', marginTop: 12, fontSize: 17, fontWeight: 700, padding: '5px 14px', borderRadius: 30, background: '#FEF3C7', color: '#92400E', border: '2px solid #FCD34D' }}>
              with Distinction
            </div>
          )}
          <div style={{ fontSize: 18, color: '#4A5068', marginTop: 22 }}>Awarded to</div>
          <div style={{ fontSize: nameSize, fontWeight: 800, letterSpacing: -2, lineHeight: 1.05, marginTop: 4, paddingBottom: 12, borderBottom: '3px solid #2563EB' }}>{cert.full_name}</div>
          <div style={{ fontSize: 17, color: '#4A5068', marginTop: 20 }}>for building and shipping</div>
          <div style={{ fontSize: 28, fontWeight: 700, color: '#1D4ED8', marginTop: 4 }}>{project?.title ?? cert.project_id}</div>
          <div style={{ fontSize: 17, color: '#4A5068', marginTop: 4 }}>{`${track} track, ${cert.level} level`}</div>

          {project && (
            <div style={{ display: 'flex', marginTop: 22, position: 'relative' }}>
              <div style={{ position: 'absolute', left: 14, right: 170, top: 14, height: 3, background: '#BFDBFE' }} />
              {project.milestones.map((m, i) => (
                <div key={i} style={{ display: 'flex', flexDirection: 'column', width: '25%', paddingRight: 10 }}>
                  <div style={{ display: 'flex', width: 30, height: 30, borderRadius: 30, background: '#2563EB', color: '#fff', fontSize: 15, fontWeight: 700, alignItems: 'center', justifyContent: 'center' }}>{String(i + 1)}</div>
                  <div style={{ fontSize: 15, fontWeight: 700, marginTop: 8 }}>{m.title}</div>
                </div>
              ))}
            </div>
          )}

          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 'auto' }}>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ fontSize: 15, color: '#4A5068' }}>Issued on</div>
              <div style={{ fontSize: 20, fontWeight: 700, marginTop: 2 }}>{fmt(new Date(cert.issued_at))}</div>
            </div>
            {/* seal */}
            <div style={{ display: 'flex', width: 92, height: 92, borderRadius: 92, border: '3px solid #1E3A8A', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ display: 'flex', width: 64, height: 64, borderRadius: 64, border: '1.5px solid #1E3A8A', alignItems: 'center', justifyContent: 'center' }}>
                <Mark s={34} light />
              </div>
            </div>
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: OG_FONTS }
  );
}
