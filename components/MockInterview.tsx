'use client';
import { useState } from 'react';

const APPS = [
  { name: 'ChatGPT', url: 'https://chatgpt.com' },
  { name: 'Gemini', url: 'https://gemini.google.com' },
  { name: 'Claude', url: 'https://claude.ai' },
  { name: 'Copilot', url: 'https://copilot.microsoft.com' },
];

/** Copies a ready mock-interview prompt for any AI chat app. */
export default function MockInterview({ prompt }: { prompt: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="mock">
      <button
        type="button"
        className="btn btn-primary"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(prompt);
            setCopied(true);
            setTimeout(() => setCopied(false), 2500);
          } catch {
            /* clipboard blocked: the text is below */
          }
        }}
      >
        {copied ? 'Copied ✓ Now paste it in an AI chat' : 'Copy my mock-interview prompt'}
      </button>
      <p className="small muted">
        Paste it into{' '}
        {APPS.map((a, i) => (
          <span key={a.name}>
            <a href={a.url} target="_blank" rel="noreferrer">{a.name}</a>
            {i < APPS.length - 1 ? ', ' : ''}
          </span>
        ))}
        . It asks one question at a time, scores your answer and shows a better outline. Practise out loud.
      </p>
      <details>
        <summary className="small">See the prompt</summary>
        <textarea className="textarea" readOnly rows={8} value={prompt} onFocus={(e) => e.currentTarget.select()} aria-label="Mock interview prompt" />
      </details>
    </div>
  );
}
