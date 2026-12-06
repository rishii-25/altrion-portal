import Countdown from './Countdown';
import { cohortStart, cohortWeek, dueEnd, finalDeadline, fmtDate, submissionsClosed } from '@/lib/schedule';

/** One-line deadline reminder for the top of the project page. `start` is a next project's own start date. */
export default function DeadlineStrip({ start = cohortStart() }: { start?: Date }) {
  const now = Date.now();
  const own = start.getTime() !== cohortStart().getTime();
  const week = cohortWeek(now, start);
  const final = finalDeadline(own ? start : undefined);
  if (submissionsClosed(now, own ? start : undefined)) return <p className="dl-strip closed">Submissions closed on {fmtDate(final)}.</p>;
  return (
    <p className="dl-strip">
      {week < 0 ? (
        <span>Starts {fmtDate(start)} · <Countdown to={start.toISOString()} now={now} compact /></span>
      ) : week <= 3 ? (
        <span>Week {week + 1} due {fmtDate(dueEnd(week, start))}, 11:59 pm · <Countdown to={dueEnd(week, start).toISOString()} now={now} compact /></span>
      ) : (
        <span>Grace week: finish everything</span>
      )}
      <span className="dl-sep" aria-hidden="true" />
      <span>Final deadline {fmtDate(final)} · <Countdown to={final.toISOString()} now={now} compact /></span>
    </p>
  );
}
