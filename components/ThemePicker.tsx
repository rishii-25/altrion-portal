'use client';
import { useEffect, useState } from 'react';

type Theme = 'night' | 'light' | 'system';
const OPTIONS: { id: Theme; name: string; note: string }[] = [
  { id: 'night', name: 'Night', note: 'Navy with soft blue light. The default.' },
  { id: 'light', name: 'Light', note: 'White pages with the same blues. Easy in daylight.' },
  { id: 'system', name: 'Match my device', note: 'Light or Night, following your phone or laptop.' },
];

function apply(t: Theme) {
  const dark = t === 'night' || (t === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  if (dark) delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = 'light';
}

export default function ThemePicker() {
  const [theme, setTheme] = useState<Theme>('night');
  useEffect(() => {
    let saved: Theme = 'night';
    try { saved = (localStorage.getItem('altrion-theme') as Theme) || 'night'; } catch {}
    setTheme(saved);
  }, []);
  function choose(t: Theme) {
    setTheme(t);
    try { localStorage.setItem('altrion-theme', t); } catch {}
    apply(t);
  }
  return (
    <div className="theme-grid" role="radiogroup" aria-label="Theme">
      {OPTIONS.map((o) => (
        <button key={o.id} type="button" role="radio" aria-checked={theme === o.id} className={`theme-opt${theme === o.id ? ' on' : ''}`} onClick={() => choose(o.id)}>
          <span className={`theme-swatch sw-${o.id}`} aria-hidden="true">
            <i /><i /><i />
          </span>
          <span className="theme-name">{o.name}</span>
          <span className="small muted">{o.note}</span>
        </button>
      ))}
    </div>
  );
}
