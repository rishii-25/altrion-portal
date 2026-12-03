'use client';
import { useEffect } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { saveGeminiKey, type KeyState } from '@/app/actions/keys';

function Save({ replace }: { replace: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button className="btn btn-primary" type="submit" disabled={pending}>
      {pending ? 'Checking the key…' : replace ? 'Replace key' : 'Connect key'}
    </button>
  );
}

export default function KeyForm({ replace, onConnected, label }: { replace: boolean; onConnected?: () => void; label?: string }) {
  const [state, action] = useFormState<KeyState, FormData>(saveGeminiKey, {});
  useEffect(() => {
    if (state.ok) onConnected?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);
  return (
    <form action={action} className="key-form">
      <label htmlFor="gemini-key" className="claim-label">{label ?? (replace ? 'Paste a new key' : 'Paste your Gemini API key')}</label>
      <div className="key-row">
        <input id="gemini-key" name="key" type="password" className="input" placeholder="AIza…" autoComplete="off" spellCheck={false} required />
        <Save replace={replace} />
      </div>
      {state.error && <p className="alert bad" role="alert">{state.error}</p>}
      {state.ok && <p className="alert ok" role="status">{state.ok}</p>}
    </form>
  );
}
