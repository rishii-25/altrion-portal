'use client';
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

type Side = 'left' | 'right';
type SplitCtx = { side: Side; swap: () => void; reset: () => void };

const Ctx = createContext<SplitCtx | null>(null);
/** Lets the tutor header show the swap-side button when it sits inside a split view. */
export const useSplit = () => useContext(Ctx);

const KEY = 'altrion-split-v2';
const DEFAULT = 0.42; // share of the width the tutor takes
const MIN_TUTOR = 320; // px
const MIN_MAIN = 360; // px

export default function SplitView({ tutor, children }: { tutor: React.ReactNode; children: React.ReactNode }) {
  const [ratio, setRatio] = useState(DEFAULT);
  const [side, setSide] = useState<Side>('right');
  const [view, setView] = useState<'work' | 'tutor'>('work');
  const [dragging, setDragging] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  // On phones, jump to the tutor tab when a page button puts a question in the tutor box.
  useEffect(() => {
    const onAsk = () => setView('tutor');
    window.addEventListener('altrion:ask', onAsk);
    return () => window.removeEventListener('altrion:ask', onAsk);
  }, []);

  // Restore this viewer's last layout.
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (saved && typeof saved.ratio === 'number') setRatio(saved.ratio);
      if (saved && (saved.side === 'left' || saved.side === 'right')) setSide(saved.side);
    } catch {}
  }, []);

  const save = useCallback((r: number, s: Side) => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ ratio: r, side: s }));
    } catch {}
  }, []);

  const clamp = useCallback((r: number) => {
    const w = boxRef.current?.getBoundingClientRect().width || 1200;
    const lo = Math.min(0.5, MIN_TUTOR / w);
    const hi = Math.max(0.5, 1 - MIN_MAIN / w);
    return Math.min(hi, Math.max(lo, r));
  }, []);

  const fromPointer = (clientX: number) => {
    const box = boxRef.current?.getBoundingClientRect();
    if (!box) return ratio;
    const x = (clientX - box.left) / box.width;
    return clamp(side === 'left' ? x : 1 - x);
  };

  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    document.body.classList.add('resizing');
  };
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragging) setRatio(fromPointer(e.clientX));
  };
  const onUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    setDragging(false);
    document.body.classList.remove('resizing');
    const r = fromPointer(e.clientX);
    setRatio(r);
    save(r, side);
  };

  const onKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    // Arrow keys move the divider itself, whichever side the tutor is on.
    const step = e.shiftKey ? 0.1 : 0.03;
    let r = ratio;
    if (e.key === 'ArrowLeft') r = side === 'left' ? ratio - step : ratio + step;
    else if (e.key === 'ArrowRight') r = side === 'left' ? ratio + step : ratio - step;
    else if (e.key === 'Home') r = 0;
    else if (e.key === 'End') r = 1;
    else return;
    e.preventDefault();
    r = clamp(r);
    setRatio(r);
    save(r, side);
  };

  const swap = useCallback(() => {
    setSide((s) => {
      const next = s === 'left' ? 'right' : 'left';
      save(ratio, next);
      return next;
    });
  }, [ratio, save]);

  const reset = useCallback(() => {
    setRatio(DEFAULT);
    save(DEFAULT, side);
  }, [side, save]);

  return (
    <Ctx.Provider value={{ side, swap, reset }}>
      <div className="split-wrap">
        <div className="split-tabs" role="tablist" aria-label="Choose a panel">
          <button role="tab" aria-selected={view === 'work'} className={view === 'work' ? 'on' : ''} onClick={() => setView('work')}>
            Project
          </button>
          <button role="tab" aria-selected={view === 'tutor'} className={view === 'tutor' ? 'on' : ''} onClick={() => setView('tutor')}>
            AI tutor
          </button>
        </div>
        <div
          ref={boxRef}
          className={`split ${side} show-${view}`}
          style={{ ['--tutor-w' as string]: `${(ratio * 100).toFixed(2)}%` }}
        >
          <section className="split-pane split-tutor" aria-label="AI tutor panel">
            {tutor}
          </section>
          <div
            className={`divider${dragging ? ' dragging' : ''}`}
            role="separator"
            aria-orientation="vertical"
            aria-label="Resize tutor panel. Use arrow keys, or double-click to reset."
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(ratio * 100)}
            tabIndex={0}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
            onDoubleClick={reset}
            onKeyDown={onKey}
            title="Drag to resize · double-click to reset"
          >
            <span className="grip" aria-hidden="true" />
          </div>
          <div className="split-pane split-main">
            <div className="split-inner">{children}</div>
          </div>
        </div>
      </div>
    </Ctx.Provider>
  );
}
