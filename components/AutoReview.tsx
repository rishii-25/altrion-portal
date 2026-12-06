'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

const TICK_KEY = 'altrion-review-tick';
const TICK_EVERY = 10 * 60000;

/**
 * Keeps AI reviews moving without anyone clicking a button.
 * - Student pages: if this student's submission is still waiting for the AI, ask for the review
 *   (after the submit form's own attempt has had time to finish), then refresh the page.
 * - Otherwise, at most every 10 minutes per browser, nudge the queue so other students' reviews never get stuck.
 * - Reviews page (`staff`): run the waiting reviews as soon as the page opens.
 */
export default function AutoReview({ waiting, submittedAt, staff = false }: { waiting: boolean; submittedAt?: string | null; staff?: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const run = async () => {
      if (cancelled) return;
      setBusy(waiting);
      try {
        const r = await fetch(staff ? '/api/review/run' : '/api/review', { method: 'POST' });
        await r.json().catch(() => null);
      } catch {
        /* the daily job and the next page view will retry */
      }
      if (cancelled) return;
      setBusy(false);
      if (waiting) router.refresh();
    };

    if (waiting) {
      // Avoid a refresh loop if Gemini keeps failing: at most one automatic try per submission per 2 minutes.
      const key = `altrion-review-try-${staff ? 'staff' : submittedAt ?? ''}`;
      let last = 0;
      try { last = Number(sessionStorage.getItem(key) || 0); } catch { /* storage blocked */ }
      const sinceTry = Date.now() - last;
      // A fresh submission is being reviewed by the submit form itself: give it 90 seconds first.
      const sinceSubmit = submittedAt ? Date.now() - new Date(submittedAt).getTime() : Infinity;
      const wait = Math.max(0, staff ? 0 : 90000 - sinceSubmit, 120000 - sinceTry);
      timer = setTimeout(() => {
        try { sessionStorage.setItem(key, String(Date.now())); } catch { /* ignore */ }
        run();
      }, wait);
    } else if (!staff) {
      let last = 0;
      try { last = Number(localStorage.getItem(TICK_KEY) || 0); } catch { /* ignore */ }
      if (Date.now() - last > TICK_EVERY) {
        try { localStorage.setItem(TICK_KEY, String(Date.now())); } catch { /* ignore */ }
        timer = setTimeout(run, 4000);
      }
    }
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [waiting, submittedAt, staff, router]);

  if (!busy) return null;
  return (
    <p className="alert info" role="status">
      {staff ? 'Running the waiting AI reviews now… this page refreshes when they’re done.' : 'The AI reviewer is checking your latest submission… this page updates by itself in about a minute.'}
    </p>
  );
}
