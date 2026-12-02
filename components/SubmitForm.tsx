'use client';
import { useFormState, useFormStatus } from 'react-dom';
import { submitMilestone, type SubmitState } from '@/app/actions/student';

function Btn({ resubmit }: { resubmit: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button className="btn btn-primary" type="submit" disabled={pending}>
      {pending ? 'Submitting…' : resubmit ? 'Resubmit milestone' : 'Submit milestone'}
    </button>
  );
}

export default function SubmitForm({ index, resubmit }: { index: number; resubmit: boolean }) {
  const [state, action] = useFormState<SubmitState, FormData>(submitMilestone, {});
  return (
    <form action={action} className="stack" style={{ gap: 12, marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--line)' }}>
      <input type="hidden" name="milestone_index" value={index} />
      <label className="field" htmlFor={`url-${index}`}>
        GitHub link (your repository, or a file or commit in it)
        <input className="input" id={`url-${index}`} name="evidence_url" type="url" placeholder="https://github.com/your-name/your-project" required />
      </label>
      <label className="field" htmlFor={`note-${index}`}>
        What did you do and learn?
        <textarea className="textarea" id={`note-${index}`} name="note" placeholder="I built…, the hardest part was…, I fixed it by…" required minLength={20} />
      </label>
      <div><Btn resubmit={resubmit} /></div>
      {state.error && <p className="alert bad" role="alert">{state.error}</p>}
      {state.ok && <p className="alert ok" role="status">{state.ok}</p>}
    </form>
  );
}
