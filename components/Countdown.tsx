'use client';
import { useEffect, useState } from 'react';

function parts(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60) };
}

/** Live "days · hours · minutes" until a moment. `now` comes from the server so the first render matches. */
export default function Countdown({ to, now, done = 'Closed', compact = false }: { to: string; now: number; done?: string; compact?: boolean }) {
  const [t, setT] = useState(now);
  useEffect(() => {
    setT(Date.now());
    const id = setInterval(() => setT(Date.now()), 30000);
    return () => clearInterval(id);
  }, []);
  const left = new Date(to).getTime() - t;
  if (left <= 0) return <span className="cd-done">{done}</span>;
  const { d, h, m } = parts(left);
  if (compact) return <span className="cd-compact">{d > 0 ? `${d}d ${h}h left` : `${h}h ${m}m left`}</span>;
  return (
    <span className="cd" role="timer" aria-label={`${d} days ${h} hours ${m} minutes left`}>
      <span className="cd-cell"><b>{d}</b>days</span>
      <span className="cd-cell"><b>{h}</b>hrs</span>
      <span className="cd-cell"><b>{m}</b>min</span>
    </span>
  );
}
