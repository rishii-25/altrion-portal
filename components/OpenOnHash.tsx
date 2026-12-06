'use client';
import { useEffect } from 'react';

/** Opens the <details> inside #id and scrolls to it when the URL hash is #id (on load and on in-page link clicks). */
export default function OpenOnHash({ id }: { id: string }) {
  useEffect(() => {
    const go = () => {
      if (window.location.hash !== `#${id}`) return;
      const el = document.getElementById(id);
      if (!el) return;
      const d = el.querySelector('details');
      if (d) d.open = true;
      requestAnimationFrame(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    };
    go();
    const t = setTimeout(go, 300); // after layout settles on first load
    window.addEventListener('hashchange', go);
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.(`a[href$="#${id}"]`);
      if (a) { setTimeout(go, 50); setTimeout(go, 300); } // same hash clicked again: hashchange won't fire
    };
    document.addEventListener('click', onClick);
    return () => { clearTimeout(t); window.removeEventListener('hashchange', go); document.removeEventListener('click', onClick); };
  }, [id]);
  return null;
}
