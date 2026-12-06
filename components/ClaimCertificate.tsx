'use client';
import { createContext, useContext, useState, type ReactNode } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { claimCertificate, type ClaimState } from '@/app/actions/student';
import StarInput from './StarInput';
import { MOST_USEFUL } from '@/content/feedback-options';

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
      {pending ? 'Issuing your certificate…' : 'Submit feedback and claim my certificate'}
    </button>
  );
}

export function ClaimForm() {
  const { name, setName } = useContext(NameCtx);
  const [state, action] = useFormState<ClaimState, FormData>(claimCertificate, {});
  return (
    <form action={action} className="claim-form">
      <div className="claim-step">
        <h2 className="claim-step-title">1. Rate your cohort</h2>
        <p className="small muted">Honest feedback helps us improve the next cohort. Your rating doesn’t affect your certificate in any way.</p>
        <StarInput name="rating" label="Overall, how was the Altrion cohort?" />
        <StarInput name="tutor_rating" label="How helpful was the AI tutor?" />
        <StarInput name="review_rating" label="How useful was the feedback on your weekly submissions?" />
        <label htmlFor="fb-helped" className="claim-label">How did Altrion help you? <span className="muted small">(in your own words)</span></label>
        <textarea id="fb-helped" name="helped_text" className="textarea" rows={3} minLength={20} maxLength={600} required placeholder="e.g. It helped me pick VLSI as my direction, and I now have a real project on GitHub that I can explain in interviews." />
        <fieldset className="stars-field">
          <legend className="claim-label">Which part helped you the most?</legend>
          <div className="fb-chips">
            {MOST_USEFUL.map((h) => (
              <label key={h.id} className="fb-chip">
                <input type="radio" name="most_useful" value={h.id} />
                <span>{h.label}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <label htmlFor="fb-review" className="claim-label">What did you build, and what did you learn?</label>
        <textarea id="fb-review" name="review" className="textarea" rows={4} minLength={30} maxLength={600} required placeholder="e.g. I built a single-cycle RISC-V core in Verilog. I finally understood how the datapath and control fit together, and learned to debug with GTKWave." />
        <label htmlFor="fb-improve" className="claim-label">
          What should we improve? <span className="muted small">(optional, only the Altrion team sees this)</span>
        </label>
        <textarea id="fb-improve" name="improve" className="textarea" rows={3} maxLength={600} placeholder="Anything that was confusing, slow or missing." />
        <label className="claim-check">
          <input type="checkbox" name="public_ok" value="yes" />
          <span>Show my review (name, rating, project and what I built) on Altrion’s public reviews page. The “improve” answer always stays private.</span>
        </label>
        <label htmlFor="fb-college" className="claim-label">
          College <span className="muted small">(optional, shown with your review)</span>
        </label>
        <input id="fb-college" name="college" className="input" maxLength={80} placeholder="e.g. NIT Andhra Pradesh" />
      </div>

      <div className="claim-step">
      <h2 className="claim-step-title">2. Your name on the certificate</h2>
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
      </div>
      {state.error && <p className="alert bad" role="alert">{state.error}</p>}
      <ClaimButton />
    </form>
  );
}
