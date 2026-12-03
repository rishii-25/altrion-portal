'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';

const KEY = 'altrion-repo-ready';

/** First-week checklist on the dashboard. Hides itself once everything is done. */
export default function GettingStarted({ keyConnected, week1Submitted }: { keyConnected: boolean; week1Submitted: boolean }) {
  const [repo, setRepo] = useState(false);
  useEffect(() => {
    try {
      setRepo(localStorage.getItem(KEY) === '1');
    } catch {
      /* storage blocked: the box just starts unticked */
    }
  }, []);
  const markRepo = (v: boolean) => {
    setRepo(v);
    try {
      localStorage.setItem(KEY, v ? '1' : '0');
    } catch {}
  };

  const repoDone = repo || week1Submitted;
  const steps = [
    { done: true, title: 'Choose your project', body: 'Done. You can still change it until you submit Week 1.' },
    { done: keyConnected, title: 'Connect the AI tutor', body: <>Paste your free Gemini key in the tutor panel or <Link href="/settings#tutor-key">Settings</Link>. Takes 2 minutes.</> },
    {
      done: repoDone,
      title: 'Create a public GitHub repo',
      body: (
        <>
          One repo for your project, one folder per week. <Link href="/guide#github">See how</Link> (no Git install needed).{' '}
          {!week1Submitted && (
            <label className="gs-tick">
              <input type="checkbox" checked={repo} onChange={(e) => markRepo(e.target.checked)} /> I’ve made it
            </label>
          )}
        </>
      ),
    },
    { done: week1Submitted, title: 'Submit Week 1', body: <>Follow the 5 steps on <Link href="/project">My project</Link>, then submit your Week 1 folder link.</> },
  ];
  const doneCount = steps.filter((s) => s.done).length;
  if (doneCount === steps.length) return null;

  return (
    <section className="card gs-card" aria-label="Getting started">
      <div className="gs-head">
        <h2 style={{ fontSize: 20 }}>Getting started</h2>
        <span className="muted small">{doneCount} of {steps.length} done</span>
      </div>
      <div className="gs-bar" aria-hidden="true"><span style={{ width: `${(doneCount / steps.length) * 100}%` }} /></div>
      <ol className="gs-list">
        {steps.map((s, i) => (
          <li key={i} className={s.done ? 'done' : ''}>
            <span className="gs-mark" aria-hidden="true">{s.done ? '✓' : i + 1}</span>
            <div>
              <p className="gs-title">{s.title}{s.done && <span className="sr-only"> (done)</span>}</p>
              <p className="muted small">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
