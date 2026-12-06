import { toggleFeedbackHidden } from '@/app/actions/staff';
import Shell from '@/components/Shell';
import { getProject } from '@/content/projects';
import { allFeedback } from '@/lib/feedback';
import { MOST_USEFUL, usefulLabel } from '@/content/feedback-options';
import { requireProfile } from '@/lib/session';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Feedback · Altrion' };

export default async function FeedbackPage() {
  const me = await requireProfile(['mentor', 'admin']);
  const rows = await allFeedback();
  const avg = (k: 'rating' | 'tutor_rating') => (rows.length ? (rows.reduce((a, r) => a + r[k], 0) / rows.length).toFixed(1) : '–');
  // Impact answers (older responses may not have them).
  const reviewScores = rows.map((r) => r.review_rating).filter((n): n is number => typeof n === 'number');
  const pct = (n: number, d: number) => (d ? Math.round((n / d) * 100) : 0);
  const usefulBase = rows.filter((r) => r.most_useful).length;
  const usefulStats = MOST_USEFUL.map((h) => ({ ...h, n: rows.filter((r) => r.most_useful === h.id).length })).sort((a, b) => b.n - a.n);

  return (
    <Shell profile={me} active="/feedback">
      <div className="page-head">
        <div>
          <h1>Feedback</h1>
          <p className="muted" style={{ marginTop: 6 }}>
            {rows.length} responses · overall {avg('rating')}/5 · AI tutor {avg('tutor_rating')}/5 · {rows.filter((r) => r.public_ok).length} agreed to be shown publicly
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <a className="btn btn-line" href="/reviews" target="_blank" rel="noreferrer">Open public reviews page</a>
          <a className="btn btn-primary" href="/api/feedback-csv">Download CSV</a>
        </div>
      </div>
      <p className="muted small" style={{ marginBottom: 12 }}>
        Keep it honest: every rating counts in the public average. Hide a review only if it’s spam or abusive, never because it’s critical.
      </p>
      {usefulBase > 0 && (
        <div className="fb-stats">
          <section className="card">
            <p className="muted small">AI review feedback ({reviewScores.length} rated)</p>
            <p style={{ font: '800 34px var(--font-display),sans-serif', color: '#fff' }}>{reviewScores.length ? (reviewScores.reduce((a, b) => a + b, 0) / reviewScores.length).toFixed(1) : '–'}<span className="muted" style={{ fontSize: 18 }}>/5</span></p>
            <p className="small muted">How useful students found the feedback on their weekly submissions.</p>
          </section>
          <section className="card">
            <p className="muted small">Most useful part ({usefulBase} answered)</p>
            {usefulStats.map((h) => (
              <div key={h.id} className="fb-bar">
                <span>{h.label}</span>
                <b>{pct(h.n, usefulBase)}%</b>
                <div className="fb-bar-track"><div className="fb-bar-fill" style={{ width: `${pct(h.n, usefulBase)}%` }} /></div>
              </div>
            ))}
          </section>
        </div>
      )}
      <div className="stack">
        {rows.length === 0 && <p className="card muted">No feedback yet. Students give it when they claim their certificate.</p>}
        {rows.map((r) => (
          <article key={`${r.user_id}-${r.project_id}`} className="card" style={{ opacity: r.hidden ? 0.55 : 1 }}>
            <div className="ms-head">
              <div>
                <p className="muted small">{r.display_name}{r.college ? ` · ${r.college}` : ''} · {getProject(r.project_id)?.title ?? r.project_id}</p>
                <p style={{ marginTop: 2, fontWeight: 700 }}>
                  Overall {r.rating}/5 · Tutor {r.tutor_rating}/5
                  {typeof r.review_rating === 'number' ? ` · Review feedback ${r.review_rating}/5` : ''}
                </p>
              </div>
              <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                <span className={`badge ${r.public_ok ? 'ok' : ''}`}>{r.public_ok ? 'Public OK' : 'Private'}</span>
                {r.hidden && <span className="badge bad">Hidden</span>}
                <form action={toggleFeedbackHidden}>
                  <input type="hidden" name="user_id" value={r.user_id} />
                  <input type="hidden" name="project_id" value={r.project_id} />
                  <input type="hidden" name="hidden" value={r.hidden ? 'false' : 'true'} />
                  <button className="btn btn-line btn-sm" type="submit">{r.hidden ? 'Unhide' : 'Hide (spam/abuse)'}</button>
                </form>
              </span>
            </div>
            <p style={{ marginTop: 10 }}>“{r.review}”</p>
            {r.helped_text && <p className="small" style={{ marginTop: 8 }}><b>How Altrion helped:</b> {r.helped_text}</p>}
            {r.most_useful && <p className="small muted" style={{ marginTop: 4 }}>Most useful: <b>{usefulLabel(r.most_useful)}</b></p>}
            {r.improve && (
              <p className="alert info" style={{ marginTop: 10 }}>
                <b>Improve:</b> {r.improve}
              </p>
            )}
          </article>
        ))}
      </div>
    </Shell>
  );
}
