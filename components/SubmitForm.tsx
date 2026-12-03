'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useFormState, useFormStatus } from 'react-dom';
import { submitMilestone, type SubmitState } from '@/app/actions/student';

function Btn({ resubmit, busy }: { resubmit: boolean; busy: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button className="btn btn-primary" type="submit" disabled={pending || busy}>
      {pending ? 'Submitting…' : resubmit ? 'Resubmit milestone' : 'Submit milestone'}
    </button>
  );
}

type Review = { outcome: 'approved' | 'changes_requested' | 'needs_human' | 'skipped'; message: string };

export default function SubmitForm({ index, resubmit }: { index: number; resubmit: boolean }) {
  const [state, action] = useFormState<SubmitState, FormData>(submitMilestone, {});
  const [reviewing, setReviewing] = useState(false);
  const [review, setReview] = useState<Review | null>(null);
  const started = useRef<SubmitState | null>(null);
  const router = useRouter();

  // Right after a successful submit, ask the AI reviewer to check the GitHub link.
  useEffect(() => {
    if (!state.ok || !state.review || started.current === state) return;
    started.current = state;
    setReviewing(true);
    setReview(null);
    fetch('/api/review', { method: 'POST' })
      .then((r) => r.json())
      .then((d: Review) => setReview(d))
      .catch(() => setReview({ outcome: 'needs_human', message: 'Your submission is saved. It will be reviewed within 24 hours.' }))
      .finally(() => {
        setReviewing(false);
        router.refresh();
      });
  }, [state, router]);

  return (
    <form action={action} className="stack" style={{ gap: 12, marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--line)' }}>
      <input type="hidden" name="milestone_index" value={index} />
      <label className="field" htmlFor={`url-${index}`}>
        GitHub link (this week’s folder, your repository, or a commit)
        <input className="input" id={`url-${index}`} name="evidence_url" type="url" placeholder="https://github.com/your-name/your-project/tree/main/week1" required />
      </label>
      <label className="field" htmlFor={`note-${index}`}>
        What did you do and learn?
        <textarea className="textarea" id={`note-${index}`} name="note" placeholder="I built…, the hardest part was…, I fixed it by…" required minLength={20} />
      </label>
      <p className="small muted">An AI reviewer checks your GitHub against this week’s tasks first. Approval can take up to 24 hours (Week 4 always goes to a mentor). Make sure the repository is Public. Not reviewed after 24 hours? Email <a href="mailto:altrionhq@gmail.com">altrionhq@gmail.com</a>.</p>
      <div><Btn resubmit={resubmit} busy={reviewing} /></div>
      {state.error && <p className="alert bad" role="alert">{state.error}</p>}
      {reviewing && (
        <p className="alert info" role="status">
          Submitted. The AI reviewer is reading your GitHub now. This usually takes under a minute…
        </p>
      )}
      {review && review.outcome === 'approved' && <p className="alert ok" role="status">Approved! The next week is now unlocked. Your feedback is shown above.</p>}
      {review && review.outcome === 'changes_requested' && <p className="alert bad" role="status">A few things need fixing. Read the feedback above, update your GitHub and resubmit.</p>}
      {review && (review.outcome === 'needs_human' || review.outcome === 'skipped') && (
        <p className="alert info" role="status">
          {index === 3
            ? 'Submitted. Your final week gets a quick AI check and then a mentor review before your certificate unlocks. Please allow up to 24 hours; you’ll get an email. Not reviewed after 24 hours? Email altrionhq@gmail.com.'
            : 'Submitted. Please allow up to 24 hours for approval; you’ll get an email when it’s done. Not reviewed after 24 hours? Email altrionhq@gmail.com.'}
        </p>
      )}
    </form>
  );
}
