import { doubtSession, REVIEW_HOURS, SUPPORT_EMAIL } from '@/lib/community';

/** Dashboard card: weekly live doubt session + how to get help. */
export default function SupportCard() {
  const s = doubtSession();
  return (
    <section className="card sup-card" aria-label="Live help">
      <div className="sup-live">
        <span className="sup-dot" aria-hidden="true" />
        <div>
          <p className="sup-title">Weekly doubt session on WhatsApp</p>
          <p className="muted small">{s.when}</p>
          <p className="small" style={{ marginTop: 4 }}>Post your errors (with a screenshot), wiring doubts and questions about reviews in the group during the session.</p>
        </div>
        {s.link && (
          <a className="btn btn-primary btn-sm" href={s.link} target="_blank" rel="noreferrer">Open WhatsApp group</a>
        )}
      </div>
      <p className="small muted sup-help">
        Reviews can take up to {REVIEW_HOURS} hours. Not reviewed after {REVIEW_HOURS} hours, or anything not working? Email{' '}
        <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> with your name, project and a screenshot.
      </p>
    </section>
  );
}
