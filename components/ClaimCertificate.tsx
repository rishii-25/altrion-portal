'use client';
import { createContext, useContext, useState, type ReactNode } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { claimCertificate, type ClaimState } from '@/app/actions/student';

const NameCtx = createContext<{ name: string; setName: (s: string) => void }>({ name: '', setName: () => {} });

/** Shares the name being typed between the form and the live certificate preview. */
export function ClaimProvider({ initial, children }: { initial: string; children: ReactNode }) {
  const [name, setName] = useState(initial);
  return <NameCtx.Provider value={{ name, setName }}>{children}</NameCtx.Provider>;
}

export function LiveName({ fallback }: { fallback: string }) {
  const { name } = useContext(NameCtx);
  const v = name.replace(/\s+/g, ' ').trim();
  return <>{v || fallback}</>;
}

function ClaimButton() {
  const { pending } = useFormStatus();
  return (
    <button className="btn btn-primary" type="submit" disabled={pending}>
      {pending ? 'Issuing your certificate…' : 'Claim my certificate'}
    </button>
  );
}

export function ClaimForm() {
  const { name, setName } = useContext(NameCtx);
  const [state, action] = useFormState<ClaimState, FormData>(claimCertificate, {});
  return (
    <form action={action} className="claim-form">
      <label htmlFor="cert-name" className="claim-label">Name on your certificate</label>
      <input
        id="cert-name"
        name="full_name"
        className="input claim-input"
        value={name}
        onChange={(e) => setName(e.target.value)}
        maxLength={60}
        autoComplete="name"
        placeholder="e.g. Sai Charan Reddy"
        required
      />
      <p className="small muted">Type it exactly as you want it printed, with correct capitals. Watch the preview below update as you type.</p>
      <label className="claim-check">
        <input type="checkbox" name="confirm" value="yes" required />
        <span>This is my correct name. I understand it can’t be changed after I claim, because it appears on my public verify page.</span>
      </label>
      {state.error && <p className="alert bad" role="alert">{state.error}</p>}
      <ClaimButton />
    </form>
  );
}
