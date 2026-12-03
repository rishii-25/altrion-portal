// Cohort calendar. COHORT_START is the first day of Week 1 (YYYY-MM-DD, India time).
// Week n (0-based) runs from start + 7n days to start + 7n + 6 days.

const DAY = 86400000;
const IST = 5.5 * 3600000;

export function cohortStart(): Date {
  const s = process.env.COHORT_START || '2026-12-15';
  return new Date(`${s}T00:00:00+05:30`);
}

/** Today's date at India midnight, as a Date. */
function todayIST(now = Date.now()): number {
  return Math.floor((now + IST) / DAY) * DAY - IST;
}

/** Last day of a week (0-based), at India midnight. */
export function dueDate(week: number): Date {
  return new Date(cohortStart().getTime() + (7 * week + 6) * DAY);
}

/** Which week the cohort is in today (-1 before start, 0..3 during, 4 after). */
export function cohortWeek(now = Date.now()): number {
  const d = Math.floor((todayIST(now) - cohortStart().getTime()) / DAY);
  if (d < 0) return -1;
  return Math.min(4, Math.floor(d / 7));
}

/** Days from today until the due date of a week (0 = due today, negative = overdue). */
export function daysUntilDue(week: number, now = Date.now()): number {
  return Math.round((dueDate(week).getTime() - todayIST(now)) / DAY);
}

export function fmtDate(d: Date): string {
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' });
}

/** Last moment to submit any week (end of FINAL_DEADLINE day, India time). Default: one grace week after Week 4. */
export function finalDeadline(): Date {
  const s = process.env.FINAL_DEADLINE || '2027-01-18';
  return new Date(`${s}T23:59:59+05:30`);
}

export function submissionsClosed(now = Date.now()): boolean {
  return now > finalDeadline().getTime();
}

/** End of a week's due day (11:59 pm India time). */
export function dueEnd(week: number): Date {
  return new Date(dueDate(week).getTime() + DAY - 1000);
}
