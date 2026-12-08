'use client';
import { useEffect, useRef, useState } from 'react';
import Badge from './Badge';
import { BADGES, type BadgeDef } from '@/lib/badge-defs';
import { markBadgesSeen } from '@/app/actions/badges';

const COPY: Record<string, { title: string; text: string; cta: string; href?: string }> = {
  streak3: { title: '3-day streak!', text: 'Three days in a row. Keep it up: the next badge is at 7 days.', cta: 'Keep going' },
  streak7: { title: '7-day streak!', text: 'You opened the portal every day for a week. Next badge at 15 days.', cta: 'Keep going' },
  streak15: { title: '15-day streak!', text: 'Half a month without a break. The gold badge is at 30 days.', cta: 'Keep going' },
  streak30: { title: '30-day streak!', text: 'A full month, every single day. That’s real discipline.', cta: 'Thanks!' },
  week1: { title: 'Week 1 approved!', text: 'Great start. Week 2 is now open.', cta: 'Start Week 2', href: '/project' },
  week2: { title: 'Week 2 approved!', text: 'Halfway there. Week 3 is now open.', cta: 'Start Week 3', href: '/project' },
  week3: { title: 'Week 3 approved!', text: 'One more to go. Week 4 is now open.', cta: 'Start Week 4', href: '/project' },
  week4: { title: 'Project complete!', text: 'All 4 weeks approved. Your certificate is ready to claim.', cta: 'Claim my certificate', href: '/certificate' },
};
const COLS = ['#93C5FD', '#60A5FA', '#3B82F6', '#2563EB', '#FFFFFF', '#BFDBFE', '#4ADE80'];

/** Pops up once for each newly earned badge, with confetti, then remembers it was seen. */
export default function BadgeCelebration({ fresh, name }: { fresh: string[]; name: string }) {
  const queue = fresh.map((id) => BADGES.find((b) => b.id === id)).filter(Boolean) as BadgeDef[];
  const [i, setI] = useState(0);
  const canvas = useRef<HTMLCanvasElement>(null);
  const b = queue[i];

  useEffect(() => {
    if (!b) return;
    const c = canvas.current;
    if (!c || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const W = (c.width = window.innerWidth), H = (c.height = window.innerHeight);
    const x = c.getContext('2d')!;
    type P = { x: number; y: number; vx: number; vy: number; w: number; h: number; r: number; vr: number; c: string; d: boolean };
    const ps: P[] = [];
    const burst = (cx: number, cy: number, n: number, dir: number) => {
      for (let k = 0; k < n; k++) {
        const a = dir + (Math.random() - 0.5) * 1.3, s = (15 + Math.random() * 13) * Math.min(1, H / 900);
        ps.push({ x: cx, y: cy, vx: Math.cos(a) * s, vy: Math.sin(a) * s, w: 6 + Math.random() * 6, h: 10 + Math.random() * 8, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.35, c: COLS[(Math.random() * COLS.length) | 0], d: Math.random() < 0.25 });
      }
    };
    burst(W * 0.2, H, 110, -Math.PI / 2 + 0.5);
    burst(W * 0.8, H, 110, -Math.PI / 2 - 0.5);
    const t = setTimeout(() => burst(W / 2, H * 0.33, 80, -Math.PI / 2), 120);
    let raf = 0;
    const start = performance.now();
    const frame = (now: number) => {
      x.clearRect(0, 0, W, H);
      for (const p of ps) {
        p.vy += 0.55; p.vx *= 0.985; p.vy *= 0.985; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c;
        if (p.d) { x.beginPath(); x.moveTo(0, -6); x.lineTo(5, 0); x.lineTo(0, 6); x.lineTo(-5, 0); x.fill(); }
        else x.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 1.3)));
        x.restore();
      }
      if (now - start < 4500) raf = requestAnimationFrame(frame);
      else x.clearRect(0, 0, W, H);
    };
    raf = requestAnimationFrame(frame);
    return () => { clearTimeout(t); cancelAnimationFrame(raf); };
  }, [b]);

  useEffect(() => {
    if (b) markBadgesSeen([b.id]).catch(() => {});
  }, [b]);

  if (!b) return null;
  const copy = COPY[b.id];
  const next = () => setI((n) => n + 1);
  return (
    <div className="celebrate" role="dialog" aria-modal="true" aria-labelledby="celebrate-title">
      <div className="celebrate-scrim" onClick={next} />
      <div className="celebrate-box">
        <div className="celebrate-badge"><Badge b={b} size={150} uid={`cel-${b.id}`} /></div>
        <p className="celebrate-kicker">Badge unlocked</p>
        <h2 id="celebrate-title">{copy.title}</h2>
        <p className="celebrate-text">{name ? `${copy.text.split('.')[0]}, ${name}.${copy.text.split('.').slice(1).join('.')}` : copy.text}</p>
        <div className="celebrate-row">
          {copy.href ? (
            <a className="btn btn-primary" href={copy.href} onClick={next}>{copy.cta}</a>
          ) : (
            <button type="button" className="btn btn-primary" onClick={next}>{copy.cta}</button>
          )}
          {queue.length > 1 && i < queue.length - 1 && <span className="small muted">{queue.length - i - 1} more</span>}
        </div>
      </div>
      <canvas ref={canvas} className="celebrate-confetti" aria-hidden="true" />
    </div>
  );
}
