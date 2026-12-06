'use client';
import { useFormState, useFormStatus } from 'react-dom';
import { requestNextProject, type NextState } from '@/app/actions/next';

function Send() {
  const { pending } = useFormStatus();
  return (
    <button className="btn btn-primary" type="submit" disabled={pending}>
      {pending ? 'Sending…' : 'Submit payment details'}
    </button>
  );
}

export default function NextProjectForm({ tracks, current }: { tracks: { id: string; name: string }[]; current: string }) {
  const [state, action] = useFormState<NextState, FormData>(requestNextProject, {});
  if (state.ok) {
    return (
      <div className="alert ok" role="status">
        <b>Payment details sent.</b> We’ll check it and unlock your next project, usually within 24 hours. You’ll get an email when it’s ready.
      </div>
    );
  }
  return (
    <form action={action} className="stack" style={{ gap: 14 }}>
      <label className="field" htmlFor="np-utr">
        UTR / transaction reference number
        <input className="input" id="np-utr" name="utr" required inputMode="text" autoComplete="off" placeholder="e.g. 434512345678" maxLength={30} />
        <span className="small muted">In PhonePe: History → tap the payment → copy the UTR (12 digits).</span>
      </label>
      <label className="field" htmlFor="np-payer">
        Name on your UPI / PhonePe account
        <input className="input" id="np-payer" name="payer" required maxLength={60} placeholder="As shown in the payment" />
      </label>
      <label className="field" htmlFor="np-track">
        Track for your next project
        <select className="select" id="np-track" name="track" defaultValue={current}>
          {tracks.map((t) => (
            <option key={t.id} value={t.id}>{t.name}{t.id === current ? ' (same as now)' : ''}</option>
          ))}
        </select>
        <span className="small muted">Want to try a different domain? Pick it here.</span>
      </label>
      {state.error && <p className="alert bad" role="alert">{state.error}</p>}
      <div><Send /></div>
    </form>
  );
}
