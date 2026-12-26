import Link from 'next/link';
import AskTutor from './AskTutor';
import { learningFor } from '@/content/learning';
import { hardwareFor } from '@/content/hardware';
import { workspaceFor, youtubeFor } from '@/content/workspaces';
import type { Milestone, TrackId } from '@/content/projects';

/** A concrete, copyable example of what to put in the week's folder, per track. Shown so students
 * stop guessing at "upload your code" and see exact file names instead. */
const EXAMPLE_FILES: Record<TrackId, string[]> = {
  ml: ['notebook.ipynb (or .py)', 'a saved plot/output screenshot', 'README.md'],
  vlsi: ['design.v or design.sv (or design.vhd for VHDL)', 'tb_design.v / testbench file', 'waveform.png or sim_log.txt', 'README.md'],
  robotics: ['controller code (.py / .ino)', 'a photo or short video link of it running', 'README.md'],
  embedded: ['sketch.ino (or main.c)', 'diagram.json (Wokwi) or a wiring photo', 'README.md'],
  ev: ['model.py (or .m/.slx)', 'a result plot (PNG)', 'README.md'],
};

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <div className="wstep">
      <div className="wstep-h">
        <span className="wstep-n" aria-hidden="true">{n}</span>
        <h3>
          <span className="sr-only">Step {n}: </span>
          {title}
        </h3>
      </div>
      <div className="wstep-b">{children}</div>
    </div>
  );
}

const YT = (
  <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
    <rect x="2" y="5" width="20" height="14" rx="4" fill="#FF0033" />
    <path d="M10 9.2v5.6l5-2.8z" fill="#fff" />
  </svg>
);

/** The week, laid out as steps: learn → where → tasks → ask. Submission (step 5) is rendered by the page. */
export default function WeekFlow({
  projectId,
  week,
  m,
  locked = false,
}: {
  projectId: string;
  week: number;
  m: Milestone;
  locked?: boolean;
}) {
  const learn = learningFor(projectId, week);
  const ws = workspaceFor(projectId, week);
  const kit = hardwareFor(projectId);
  const simNote = kit?.simNotes?.[week as 0 | 1 | 2 | 3];

  const learnStep = learn && (
    <Step n={1} title={locked ? 'Get ready: learn the basics first' : 'Learn the basics first'}>
      <p className="wnote">
        Spend 30–60 minutes on these <b>before</b> you start. Watch a short YouTube video or ask the AI tutor to explain each one simply, then come back and build.
      </p>
      <ul className="prereq-list">
        {learn.prereqs.map((p) => (
          <li key={p}>
            <span className="prereq-t">{p}</span>
            <span className="prereq-a">
              <a className="mini-btn yt" href={youtubeFor(projectId, p)} target="_blank" rel="noreferrer">
                {YT} YouTube<span className="sr-only">: search videos about {p} (opens a new tab)</span>
              </a>
              <AskTutor className="mini-btn" label="Ask tutor" text={`Explain "${p.replace(/^No (kit|board)\?\s*/i, '')}" simply with a small example, so I can start "${m.title}".`} />
            </span>
          </li>
        ))}
      </ul>
      <details className="deeper">
        <summary>Go deeper: docs, courses and practice (optional)</summary>
        <ul className="learn-res">
          {learn.learn.map((r) => (
            <li key={r.url}>
              {r.url.startsWith('/') ? (
                <Link href={r.url}>{r.label}</Link>
              ) : (
                <a href={r.url} target="_blank" rel="noreferrer">{r.label}</a>
              )}
              <span className="kind">{r.kind}</span>
            </li>
          ))}
        </ul>
      </details>
    </Step>
  );

  if (locked) return <div className="wflow">{learnStep}</div>;

  const c0 = m.concepts[0];
  const c1 = m.concepts[1];

  return (
    <div className="wflow">
      {learnStep}

      {ws && (
        <Step n={2} title="Where you’ll do it">
          <p className="wtool">{ws.tool}</p>
          <ol className="steps-list">
            {ws.steps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
          <p className="small" style={{ marginTop: 8 }}>
            {kit && (
              <>
                <a href="/project#parts-wiring">Parts list and pin-by-pin wiring for this project →</a>
                <br />
              </>
            )}
            <Link href={`/guide#${ws.guide}`}>Full setup steps in the Guide →</Link>
          </p>
        </Step>
      )}

      <Step n={3} title="Your tasks this week">
        <ul className="tasks" style={{ marginTop: 0 }}>
          {m.tasks.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <p className="small" style={{ marginTop: 10 }}>
          <strong>Deliverable:</strong> <span className="muted">{m.deliverable}</span>
        </p>
        {simNote && (
          <p className="alert info" style={{ marginTop: 10 }}>
            <b>Simulating without a kit?</b> {simNote} Reviewers accept this.
          </p>
        )}
      </Step>

      <Step n={4} title="Stuck? Ask the AI tutor the right way">
        <p className="wnote">
          Tap a question to put it in the tutor box, edit it, then send. The tutor <b>won’t give you the complete code or finish the work</b>: that part is yours. It gives hints, small examples and fixes so you can build it yourself and explain it in interviews.
        </p>
        <div className="ask-chips">
          <AskTutor label="How do I start the first task?" text={`How do I start "${m.tasks[0]}"? Give me the first steps and a hint, not the full code.`} />
          {c0 && <AskTutor label={`Explain ${c0}`} text={`Explain ${c0} in simple words with a small example.`} />}
          {c1 && <AskTutor label={`Explain ${c1}`} text={`Explain ${c1} in simple words with a small example.`} />}
          <AskTutor label="Make me a plan for this week" text="Give me a day-by-day plan to finish this week's tasks." />
          <AskTutor label="Mistakes to avoid" text="What common mistakes should I avoid this week, and how do I check for them?" />
          <AskTutor label="Help with an error" text={'I got this error:\n<paste the full error here>\n\nMy code around it:\n<paste the code here>'} />
          <AskTutor label="Check my work" text={'Here is what I did for this task:\n<paste your code or explain your approach>\n\nIs it correct? What should I improve?'} />
        </div>
      </Step>
    </div>
  );
}

/** Step 5, shown above the submit form. */
export function SubmitHelp({ week, projectId, track }: { week: number; projectId?: string; track?: TrackId }) {
  const gds = projectId === 'vlsi-rtl-to-gds';
  const sim = projectId === 'vlsi-apb-verification';
  const example = track && !gds ? EXAMPLE_FILES[track] : null;
  return (
    <div className="wstep submit-help" id={`submit-week-${week + 1}`}>
      <div className="wstep-h">
        <span className="wstep-n" aria-hidden="true">5</span>
        <h3>Submit this week on GitHub</h3>
      </div>
      <div className="wstep-b">
        <ol className="steps-list">
          {gds ? (
            <>
              <li>Commit your changes to your Tiny Tapeout repo and add <code>docs/week{week + 1}.md</code> with this week’s results and screenshots.</li>
              <li>Wait for the <b>Actions</b> tab to finish. The reviewer checks your test and gds results automatically, so make sure the ones this week needs are green.</li>
              <li>Copy your repository’s main page link (github.com/you/your-repo), paste it below, write what you did and learned, and submit.</li>
            </>
          ) : (
            <>
              <li>
                Put this week’s files (code, notebook, screenshots, waveforms) in a folder named <code>week{week + 1}</code>.
                {sim && <> Include the simulation log as <code>log.txt</code>: the reviewer can’t open EDA Playground, so the log is your proof.</>}
              </li>
              <li>
                On GitHub, open your project repository → <b>Add file</b> → <b>Upload files</b> → drag the folder in → <b>Commit changes</b>.
              </li>
              <li>Open that folder on GitHub, copy the link from the address bar, paste it below, write what you did and learned, and submit.</li>
            </>
          )}
        </ol>
        {example && (
          <div className="submit-example">
            <p className="small muted" style={{ margin: '0 0 6px' }}>What exactly goes in <code>week{week + 1}</code>, for example:</p>
            <pre className="submit-tree">{`week${week + 1}/\n${example.map((f, i) => `${i === example.length - 1 ? '└──' : '├──'} ${f}`).join('\n')}`}</pre>
            {track === 'vlsi' && (
              <p className="small muted">Using Vivado instead? Also include your <code>.xdc</code> constraints file, and the Timing/Utilization reports as <code>.rpt</code> if you synthesised. Skip the <code>.xpr</code> file and the <code>.runs</code>/<code>.sim</code> folders — they're auto-generated and not needed.</p>
            )}
          </div>
        )}
        <div className="submit-links">
          <Link className="btn btn-line btn-sm" href="/guide#github">
            Open the full GitHub guide
          </Link>
          <a className="btn btn-line btn-sm" href="https://github.com/signup" target="_blank" rel="noreferrer">
            No account? Create one free
          </a>
          <AskTutor className="btn btn-line btn-sm" label="Ask the tutor about GitHub" text="I'm new to GitHub. How do I upload my files for this week and get the link to submit?" />
        </div>
      </div>
    </div>
  );
}
