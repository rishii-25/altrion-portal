import Countdown from './Countdown';
import { cohortStart, cohortWeek, dueEnd, finalDeadline, fmtDate, submissionsClosed } from '@/lib/schedule';

/** Cohort calendar with live countdowns: the current week's due date and the final deadline. */
export default function DeadlineCard({ approved, complete, start = cohortStart() }: { approved: number; complete: boolean; start?: Date }) {
  const now = Date.now();
  const own = start.getTime() !== cohortStart().getTime(); // a next project on its own schedule
  const week = cohortWeek(now, start); // -1 before start, 0..3 during, 4 after Week 4
  const final = finalDeadline(own ? start : undefined);
  const closed = submissionsClosed(now, own ? start : undefined);
  const points = [
    { label: 'Start', date: start },
    ...[0, 1, 2, 3].map((i) => ({ label: `Week ${i + 1} due`, date: dueEnd(i, start) })),
    { label: 'Final deadline', date: final },
  ];
  const passed = points.filter((p) => p.date.getTime() <= now).length;

  let main: { title: string; to: Date; note: string };
  if (week < 0) main = { title: 'Cohort starts in', to: start, note: `Week 1 opens on ${fmtDate(start)}. Pick your project and connect the AI tutor before then.` };
  else if (week <= 3) {
    // Students ahead of the calendar count down to their next unapproved week, not one they've already finished.
    const next = Math.min(Math.max(week, approved), 3);
    const ahead = next > week;
    main = {
      title: `Week ${next + 1} is due in`,
      to: dueEnd(next, start),
      note: ahead
        ? `You're ahead of schedule 🎉 ${approved} of 4 weeks approved. Week ${next + 1} is due ${fmtDate(dueEnd(next, start))}, 11:59 pm.`
        : `${own ? 'Your pace' : 'Cohort pace'}: Week ${next + 1} by ${fmtDate(dueEnd(next, start))}, 11:59 pm. You have ${approved} of 4 weeks approved.`,
    };
  }
  else main = { title: 'Final deadline in', to: final, note: 'Grace week: submit any remaining weeks before the final deadline.' };

  return (
    <section className="card dl-card" aria-label="Deadlines">
      {complete ? (
        <div className="dl-main">
          <p className="dl-title">All 4 weeks approved 🎉</p>
          <p className="muted small">Your certificate is ready on the Certificate page.</p>
        </div>
      ) : closed ? (
        <div className="dl-main">
          <p className="dl-title">Submissions closed on {fmtDate(final)}</p>
          <p className="muted small">Work already submitted is still being reviewed. Questions: altrionhq@gmail.com</p>
        </div>
      ) : (
        <div className="dl-row">
          <div className="dl-main">
            <p className="dl-title">{main.title}</p>
            <Countdown to={main.to.toISOString()} now={now} />
            <p className="muted small">{main.note}</p>
          </div>
          {week >= 0 && week <= 3 && (
            <div className="dl-final">
              <p className="dl-label">Final deadline</p>
              <p className="dl-date">{fmtDate(final)}, 11:59 pm</p>
              <Countdown to={final.toISOString()} now={now} compact />
              <p className="muted small">Last day to submit any week for the certificate.</p>
            </div>
          )}
        </div>
      )}
      <ol className="dl-line" aria-label="Cohort calendar">
        {points.map((p, i) => (
          <li key={p.label} className={i < passed ? 'past' : i === passed ? 'next' : ''}>
            <span className="dl-dot" aria-hidden="true" />
            <b>{p.label}</b>
            <span>{fmtDate(p.date)}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
