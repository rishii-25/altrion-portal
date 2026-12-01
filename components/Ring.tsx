export default function Ring({ done, total = 4 }: { done: number; total?: number }) {
  const r = 50;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(1, done / total));
  return (
    <svg className="ring" viewBox="0 0 120 120" role="img" aria-label={`${done} of ${total} milestones approved`}>
      <circle cx="60" cy="60" r={r} fill="none" stroke="#E2E6EF" strokeWidth="10" />
      <circle
        cx="60"
        cy="60"
        r={r}
        fill="none"
        stroke="#2563EB"
        strokeWidth="10"
        strokeLinecap="round"
        strokeDasharray={`${c * pct} ${c}`}
        transform="rotate(-90 60 60)"
      />
      <text x="60" y="58" textAnchor="middle" fontFamily="Sora, sans-serif" fontWeight="700" fontSize="26" fill="#0B1020">
        {done}/{total}
      </text>
      <text x="60" y="80" textAnchor="middle" fontSize="12" fill="#4A5068">approved</text>
    </svg>
  );
}
