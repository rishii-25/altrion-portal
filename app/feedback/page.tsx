import { toggleFeedbackHidden } from '@/app/actions/staff';
import Shell from '@/components/Shell';
import { getProject } from '@/content/projects';
import { allFeedback } from '@/lib/feedback';
import { requireProfile } from '@/lib/session';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Feedback · Altrion' };

export default async function FeedbackPage() {
  const me = await requireProfile(['mentor', 'admin']);
  const rows = await allFeedback();
  const avg = (k: 'rating' | 'tutor_rating') => (rows.length ? (rows.reduce((a, r) => a + r[k], 0) / rows.length).toFixed(1) : '–');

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
      <div className="stack">
        {rows.length === 0 && <p className="card muted">No feedback yet. Students give it when they claim their certificate.</p>}
        {rows.map((r) => (
          <article key={r.user_id} className="card" style={{ opacity: r.hidden ? 0.55 : 1 }}>
            <div className="ms-head">
              <div>
                <p className="muted small">{r.display_name}{r.college ? ` · ${r.college}` : ''} · {getProject(r.project_id)?.title ?? r.project_id}</p>
                <p style={{ marginTop: 2, fontWeight: 700 }}>
                  Overall {r.rating}/5 · Tutor {r.tutor_rating}/5
                </p>
              </div>
              <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                <span className={`badge ${r.public_ok ? 'ok' : ''}`}>{r.public_ok ? 'Public OK' : 'Private'}</span>
                {r.hidden && <span className="badge bad">Hidden</span>}
                <form action={toggleFeedbackHidden}>
                  <input type="hidden" name="user_id" value={r.user_id} />
                  <input type="hidden" name="hidden" value={r.hidden ? 'false' : 'true'} />
                  <button className="btn btn-line btn-sm" type="submit">{r.hidden ? 'Unhide' : 'Hide (spam/abuse)'}</button>
                </form>
              </span>
            </div>
            <p style={{ marginTop: 10 }}>“{r.review}”</p>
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
