import BadgeShelf from './BadgeShelf';

/** Login streak in the top bar: a blue flame with the count; click it for this week, the best streak and the student's badges. */
export default function StreakChip({
  streak,
  best,
  today,
  earned,
  next,
}: {
  streak: number;
  best: number;
  today: number /* 0 = Mon */;
  earned: string[];
  next: { name: string; days: number } | null;
}) {
  if (streak < 1) return null;
  const on = (i: number) => i <= today && i > today - streak;
  const goal = [3, 7, 14, 21, 28, 35].find((g) => g > streak) ?? streak + 7;
  return (
    <details className="streak-chip">
      <summary aria-label={`${streak}-day login streak`}>
        <svg viewBox="0 0 64 80" width="16" height="20" aria-hidden="true">
          <defs>
            <linearGradient id="sc-o" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#1D4ED8" /><stop offset=".55" stopColor="#3B82F6" /><stop offset="1" stopColor="#93C5FD" /></linearGradient>
          </defs>
          <path d="M32 2C36 16 52 24 52 46c0 15-9 28-20 28S12 61 12 46c0-10 5-16 9-20 0 8 4 12 7 12-2-14 0-26 4-36z" fill="url(#sc-o)" />
          <path d="M32 40c3 6 10 10 10 19 0 7-4 13-10 13s-10-6-10-13c0-5 3-8 5-10 0 4 2 6 4 6-1-6 0-11 1-15z" fill="#fff" />
        </svg>
        <b>{streak}</b>
      </summary>
      <div className="streak-pop" role="dialog" aria-label="Your login streak">
        <p className="sp-title">{streak}-day streak</p>
        <p className="muted small">{streak === 1 && best > 1 ? `New streak started. Your best is ${best} days.` : `Come back tomorrow to make it ${streak + 1}.`}</p>
        <ol className="streak-days" aria-hidden="true">
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
            <li key={i} className={`${on(i) ? 'on' : ''}${i === today ? ' today' : ''}${i > today ? ' later' : ''}`}>
              <span className="sd-dot">{on(i) ? '✓' : ''}</span>
              <span className="sd-d">{d}</span>
            </li>
          ))}
        </ol>
        <div className="sp-foot">
          <span>Next goal <b>{goal} days</b></span>
          <span>Best <b>{best} days</b></span>
        </div>
        <div className="sp-badges">
          <div className="sp-bh">
            <b>My badges</b>
            <span>{earned.length} of 8 earned</span>
          </div>
          <BadgeShelf earned={earned} size={56} place="chip" />
          {next && (
            <p className="sp-next">
              Next badge: <b>{next.name}</b> in {next.days} {next.days === 1 ? 'day' : 'days'}
            </p>
          )}
        </div>
      </div>
    </details>
  );
}
