import Countdown from './Countdown';
import { cohortStart, cohortWeek, dueEnd, finalDeadline, fmtDate, submissionsClosed } from '@/lib/schedule';

/** One-line deadline reminder for the top of the project page. */
export default function DeadlineStrip() {
  const now = Date.now();
  const week = cohortWeek(now);
  const final = finalDeadline();
  if (submissionsClosed(now)) return <p className="dl-strip closed">Submissions closed on {fmtDate(final)}.</p>;
  return (
    <p className="dl-strip">
      {week < 0 ? (
        <span>Starts {fmtDate(cohortStart())} · <Countdown to={cohortStart().toISOString()} now={now} compact /></span>
      ) : week <= 3 ? (
        <span>Week {week + 1} due {fmtDate(dueEnd(week))}, 11:59 pm · <Countdown to={dueEnd(week).toISOString()} now={now} compact /></span>
      ) : (
        <span>Grace week: finish everything</span>
      )}
      <span className="dl-sep" aria-hidden="true" />
      <span>Final deadline {fmtDate(final)} · <Countdown to={final.toISOString()} now={now} compact /></span>
    </p>
  );
}
