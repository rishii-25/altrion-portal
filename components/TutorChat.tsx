'use client';
import { useEffect, useRef, useState } from 'react';
import KeyForm from './KeyForm';
import OtherAI from './OtherAI';
import { Mark } from './Logo';
import Markdown from './Markdown';
import { useSplit } from './SplitView';

type Msg = { role: 'user' | 'assistant'; content: string };

const QUICK = ['How do I start this week?', 'Explain the key concept with an example', 'I got an error (I’ll paste it)', 'What should I do next?'];

export default function TutorChat({
  name,
  milestoneTitle,
  initial,
  needsKey = false,
  altPrompt,
}: {
  name: string;
  milestoneTitle: string;
  initial: Msg[];
  /** True when the student must connect their own Gemini key before chatting. */
  needsKey?: boolean;
  /** Ready prompt for another AI app when the daily limit is used up. */
  altPrompt?: string;
}) {
  const [locked, setLocked] = useState(needsKey);
  const [messages, setMessages] = useState<Msg[]>(
    initial.length
      ? initial
      : [{ role: 'assistant', content: `Hi ${name}! I'm your Altrion tutor. We're on "${milestoneTitle}".\n\nAsk me anything about it: how to start, a concept you don't get, or paste your code or error message and I'll show you what's wrong and how to fix it. I won't write the whole project for you, but I'll get you unstuck fast.` }]
  );
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [remaining, setRemaining] = useState<number | null>(null);
  const [ownKey, setOwnKey] = useState(false);
  const [needKey, setNeedKey] = useState(false);
  const [notice, setNotice] = useState('');
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const [flash, setFlash] = useState(false);
  const split = useSplit();

  // Buttons elsewhere on the page ("Ask tutor") put a question in the box for the student to edit and send.
  useEffect(() => {
    const onAsk = (e: Event) => {
      const q = (e as CustomEvent<string>).detail;
      if (typeof q !== 'string') return;
      setText(q);
      setFlash(true);
      setTimeout(() => setFlash(false), 1200);
      setTimeout(() => {
        const el = inputRef.current;
        if (el) {
          el.focus();
          el.setSelectionRange(q.length, q.length);
        }
      }, 50);
    };
    window.addEventListener('altrion:ask', onAsk);
    return () => window.removeEventListener('altrion:ask', onAsk);
  }, []);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [messages, busy]);

  async function send(content: string) {
    const message = content.trim();
    if (!message || busy) return;
    setError('');
    setNeedKey(false);
    setNotice('');
    setBusy(true);
    setMessages((m) => [...m, { role: 'user', content: message }]);
    setText('');
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || 'Something went wrong. Try again.');
        setNeedKey(Boolean(data.needKey));
        if (data.needKey && !(typeof data.remaining === 'number' && data.remaining > 0)) setLocked(true);
        if (typeof data.remaining === 'number') setRemaining(data.remaining);
        setMessages((m) => m.slice(0, -1));
        setText(message);
      } else {
        setMessages((m) => [...m, { role: 'assistant', content: data.reply }]);
        setRemaining(typeof data.remaining === 'number' ? data.remaining : null);
        setOwnKey(Boolean(data.ownKey));
        setNotice(data.notice || '');
      }
    } catch {
      setError('No connection. Check your internet and try again.');
      setMessages((m) => m.slice(0, -1));
      setText(message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <aside className="tutor" aria-label="AI tutor">
      <div className="tutor-head">
        <Mark size={26} />
        <div style={{ flex: 1 }}>
          <strong>Altrion tutor</strong>
          <small>
            {milestoneTitle} · hints, not answers
            {ownKey ? ' · using your Gemini key' : remaining !== null ? ` · ${remaining} free left today` : ''}
          </small>
        </div>
        {split && (
          <button
            type="button"
            className="icon-btn"
            onClick={split.swap}
            title={`Move tutor to the ${split.side === 'left' ? 'right' : 'left'}`}
            aria-label={`Move tutor to the ${split.side === 'left' ? 'right' : 'left'}`}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M7 7h13M16 3l4 4-4 4M17 17H4M8 13l-4 4 4 4" />
            </svg>
          </button>
        )}
      </div>
      <div className="tutor-log" ref={logRef} aria-live="polite">
        {messages.map((m, i) => (
          m.role === 'assistant' ? (
            <div key={i} className="msg assistant"><Markdown text={m.content} /></div>
          ) : (
            <p key={i} className="msg user">{m.content}</p>
          )
        ))}
        {busy && <p className="msg assistant thinking"><span /><span /><span /><em>Thinking</em></p>}
      </div>
      {locked ? (
        <div className="tutor-gate">
          <p className="tutor-gate-title">{error && needKey ? error : 'Connect your free Gemini key to start chatting'}</p>
          <ol className="tutor-gate-steps">
            <li>
              Open{' '}
              <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">
                aistudio.google.com/apikey
              </a>{' '}
              and sign in with Google.
            </li>
            <li>
              Click <b>Create API key</b> and copy it.
            </li>
            <li>Paste it below. Free, no card needed.</li>
          </ol>
          <KeyForm
            replace={false}
            label="Your Gemini API key"
            onConnected={() => {
              setLocked(false);
              setError('');
              setNeedKey(false);
            }}
          />
          <p className="small muted">
            Stored encrypted, used only for your chats. <a href="/guide#tutor-key">Step-by-step guide with tips</a>
          </p>
          {altPrompt && (
            <div className="tutor-alt">
              <p className="small muted">Can’t get a key right now (or under 18)? You can still get help:</p>
              <OtherAI prompt={altPrompt} />
            </div>
          )}
        </div>
      ) : (
        <>
      {error && (
        <p className="alert bad" role="alert" style={{ margin: '8px 12px 0' }}>
          {error}
          {needKey && (
            <>
              {' '}
              <a href="/settings#tutor-key" className="tutor-key-link">Connect my free key</a>
            </>
          )}
        </p>
      )}
      {error && altPrompt && (
        <div style={{ margin: '8px 12px 0' }}>
          <OtherAI prompt={altPrompt} />
        </div>
      )}
      {notice && (
        <p className="alert info" role="status" style={{ margin: '8px 12px 0' }}>
          {notice} <a href="/settings#tutor-key" className="tutor-key-link">Open Settings</a>
        </p>
      )}
      {altPrompt && !error && (
        <div className="tutor-alt-row">
          <OtherAI prompt={altPrompt} compact />
        </div>
      )}
      <div className="chips" style={{ paddingTop: 10 }}>
        {QUICK.map((q) => (
          <button key={q} className="chip" type="button" disabled={busy} onClick={() => send(q)}>{q}</button>
        ))}
      </div>
      <form
        className="tutor-form"
        onSubmit={(e) => {
          e.preventDefault();
          send(text);
        }}
      >
        <label htmlFor="tutor-input" className="sr-only">Message the tutor</label>
        <textarea
          ref={inputRef}
          id="tutor-input"
          className={`textarea${flash ? ' flash' : ''}`}
          rows={2}
          value={text}
          placeholder="Ask about your project…"
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              send(text);
            }
          }}
        />
        <button className="btn btn-primary" type="submit" disabled={busy || !text.trim()}>Send</button>
      </form>
        </>
      )}
    </aside>
  );
}
