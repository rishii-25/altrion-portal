import AskTutor from './AskTutor';
import type { SetupKit as Kit } from '@/content/setup';

/** "Before you start: data & tools" card for software projects. */
export default function SetupKit({ kit, open }: { kit: Kit; open: boolean }) {
  return (
    <section id="before-you-start" className="card hw-card">
      <details open={open}>
        <summary className="hw-summary">
          <span>
            <span className="hw-title">Before you start: data &amp; tools</span>
            <span className="muted small"> · where everything comes from, with a backup option</span>
          </span>
        </summary>
        <div className="hw-body">
          {kit.items.map((it, i) => (
            <div key={it.label} className="hw-start">
              <p className="hw-h" style={{ marginTop: 0 }}>{i + 1}. {it.label}</p>
              <ol className="steps-list">
                {it.steps.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
              {it.link && (
                <a className="btn btn-line btn-sm" href={it.link.url} target="_blank" rel="noreferrer">{it.link.label}</a>
              )}
            </div>
          ))}
          <p className="small muted">
            Stuck on setup for more than 15 minutes? Ask the tutor (or another AI with your project prompt) and paste the exact error. Setup help isn’t limited like code help.
          </p>
          <div className="ask-chips">
            {(kit.ask ?? []).map((q) => (
              <AskTutor key={q} label={q} text={q} />
            ))}
            <AskTutor label="Setup error" text={'I\'m setting up: <tool or step>\nI ran: <command or click>\nI got this error:\n<paste the full error>\n\nWhat should I do?'} />
          </div>
        </div>
      </details>
    </section>
  );
}
