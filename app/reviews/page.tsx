import type { Metadata } from 'next';
import Link from 'next/link';
import { Logo } from '@/components/Logo';
import { getProject, TRACKS, type TrackId } from '@/content/projects';
import { COHORT_NAME } from '@/lib/certificates';
import { publicReviews } from '@/lib/feedback';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const { avg, count } = await publicReviews();
  const title = avg ? `Altrion reviews: ${avg}/5 from ${count} students` : 'Altrion reviews';
  return { title, description: `Ratings and reviews from students who completed Altrion ${COHORT_NAME}. Every reviewer has a verified certificate.`, openGraph: { title } };
}

function Stars({ n, size = 18 }: { n: number; size?: number }) {
  return (
    <span className="rv-stars" aria-label={`${n} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <svg key={i} viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" className={i <= Math.round(n) ? 'on' : ''}>
          <path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z" />
        </svg>
      ))}
    </span>
  );
}

export default async function ReviewsPage() {
  const { avg, tutorAvg, count, dist, reviews } = await publicReviews();
  const max = Math.max(1, ...dist);

  return (
    <div className="verify">
      <header className="verify-top">
        <Link href="https://altrionhq.vercel.app" aria-label="Altrion website"><Logo /></Link>
      </header>
      <main className="verify-main">
        <section className="rv-head">
          <div>
            <h1 className="rv-title">What students say</h1>
            <p className="muted" style={{ marginTop: 6 }}>
              Ratings from students who completed all four weeks of an Altrion cohort. Every rating counts in the average; reviews are shown with permission, unedited, and each links to the student’s verified certificate.
            </p>
          </div>
          {count > 0 ? (
            <div className="rv-score card">
              <p className="rv-big">{avg?.toFixed(1)}</p>
              <Stars n={avg ?? 0} size={22} />
              <p className="small muted" style={{ marginTop: 6 }}>{count} rating{count === 1 ? '' : 's'} · AI tutor {tutorAvg?.toFixed(1)}/5</p>
              <ul className="rv-dist" aria-label="Rating breakdown">
                {dist.map((c, i) => (
                  <li key={i}>
                    <span>{5 - i}★</span>
                    <span className="rv-bar"><span style={{ width: `${(c / max) * 100}%` }} /></span>
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>

        {reviews.length === 0 ? (
          <p className="card muted">Reviews appear here as students finish their cohort. Winter Cohort 01 runs 15 December 2026 to 11 January 2027.</p>
        ) : (
          <section className="rv-grid" aria-label="Reviews">
            {reviews.map((r) => {
              const p = getProject(r.project_id);
              return (
                <article key={r.user_id} className="card rv-card">
                  <Stars n={r.rating} />
                  <p className="rv-text">“{r.review}”</p>
                  <div className="rv-who">
                    <p className="rv-name">{r.display_name}{r.distinction && <span className="rv-dist-badge">Distinction</span>}</p>
                    <p className="small muted">
                      {[r.college, `${TRACKS[r.track as TrackId]?.name ?? r.track} · ${p?.title ?? r.project_id}`].filter(Boolean).join(' · ')}
                    </p>
                    {r.code && (
                      <Link className="rv-verified" href={`/verify/${r.code}`}>✓ Verified certificate</Link>
                    )}
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </main>
    </div>
  );
}
