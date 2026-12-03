'use client';
import { useState } from 'react';

const APPS = [
  { name: 'ChatGPT', url: 'https://chatgpt.com' },
  { name: 'Gemini', url: 'https://gemini.google.com' },
  { name: 'Claude', url: 'https://claude.ai' },
  { name: 'Copilot', url: 'https://copilot.microsoft.com' },
];

/** When the tutor's daily limit is used up: copy a ready context prompt into any free AI chat app. */
export default function OtherAI({ prompt, compact = false }: { prompt: string; compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      /* clipboard blocked: the text box below can be selected by hand */
    }
  };
  return (
    <div className={compact ? 'oai compact' : 'oai'}>
      <button type="button" className={compact ? 'oai-link' : 'btn btn-line btn-sm'} onClick={() => setOpen((v) => !v)} aria-expanded={open}>
        {open ? 'Hide' : 'Limit reached? Use another AI'}
      </button>
      {open && (
        <div className="oai-panel">
          <p className="small">
            No key yet, or hit today’s limit? That’s normal: Google’s free limit resets daily. Meanwhile, keep going in any free AI chat:
          </p>
          <ol className="oai-steps small">
            <li>
              <button type="button" className="btn btn-primary btn-sm" onClick={copy}>
                {copied ? 'Copied ✓' : 'Copy my project prompt'}
              </button>{' '}
              It tells the AI your project, this week’s tasks, your pin map and how to help you.
            </li>
            <li>
              Open one:{' '}
              {APPS.map((a, i) => (
                <span key={a.name}>
                  <a href={a.url} target="_blank" rel="noreferrer">{a.name}</a>
                  {i < APPS.length - 1 ? ' · ' : ''}
                </span>
              ))}
            </li>
            <li>Paste the prompt, then ask your question in the same chat.</li>
          </ol>
          <textarea className="textarea oai-text" readOnly value={prompt} rows={5} aria-label="Project prompt to paste into another AI" onFocus={(e) => e.currentTarget.select()} />
          <p className="small muted">Understand what any AI gives you: reviewers may ask you to explain your work. Don’t paste your Gemini key or passwords into any chat.</p>
        </div>
      )}
    </div>
  );
}
