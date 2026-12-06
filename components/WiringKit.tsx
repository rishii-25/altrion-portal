import AskTutor from './AskTutor';
import OpenOnHash from './OpenOnHash';
import type { HardwareKit } from '@/content/hardware';

/** "Parts & wiring" card: which parts to add in the simulator and exactly which pin goes where. */
export default function WiringKit({ kit, open }: { kit: HardwareKit; open: boolean }) {
  return (
    <section id="parts-wiring" className="card hw-card" style={{ scrollMarginTop: 90 }}>
      <OpenOnHash id="parts-wiring" />
      <details open={open}>
        <summary className="hw-summary">
          <span>
            <span className="hw-title">Parts &amp; wiring</span>
            <span className="muted small"> · {kit.board}{kit.sim.name === 'LTspice' ? ' · in LTspice' : ` · works in ${kit.sim.name} or on real hardware with the same pins`}</span>
          </span>
        </summary>

        <div className="hw-body">
          <div className="hw-start">
            <p className="hw-h">Set up the circuit in {kit.sim.name}</p>
            <ol className="steps-list">
              {kit.sim.start.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
            <a className="btn btn-primary btn-sm" href={kit.sim.url} target="_blank" rel="noreferrer">
              Open {kit.sim.name}
            </a>
          </div>

          <p className="hw-h">1. Parts to add</p>
          <div className="hw-scroll">
            <table className="hw-table">
              <thead>
                <tr><th>Part</th><th>{kit.sim.name === 'LTspice' ? 'Component name (press P)' : `Search in ${kit.sim.name}`}</th><th>Qty</th></tr>
              </thead>
              <tbody>
                {kit.parts.map((p) => (
                  <tr key={p.part}>
                    <td>{p.part}{p.note && <span className="hw-note">{p.note}</span>}</td>
                    <td><code>{p.sim}</code></td>
                    <td>{p.qty}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="hw-h">2. {kit.connect ?? 'Connect these pins'}</p>
          {kit.wiring.map((g) => (
            <div key={g.group} className="hw-group">
              <p className="hw-gtitle">{g.group}</p>
              <div className="hw-scroll">
                <table className="hw-table hw-wires">
                  <thead>
                    <tr><th>From</th><th aria-hidden="true"></th><th>To</th></tr>
                  </thead>
                  <tbody>
                    {g.rows.map((r) => (
                      <tr key={r.from + r.to}>
                        <td>{r.from}</td>
                        <td className="hw-arrow" aria-label="connects to">→</td>
                        <td>{r.to}{r.note && <span className="hw-note">{r.note}</span>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}

          <p className="hw-h">3. Before you run it</p>
          <ul className="hw-tips">
            {kit.tips.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>

          <div className="hw-fallback">
            <p className="hw-h" style={{ marginTop: 0 }}>Can’t find a part, or something doesn’t match?</p>
            <ul className="hw-tips">
              <li>Simulators rename parts now and then. Search a shorter word instead, like <code>motor</code>, <code>ultrasonic</code>, <code>L293</code>, <code>keypad</code> or <code>LCD</code>.</li>
              <li>If a pin is labelled differently on your board, hover over it: the tooltip shows its name. Match by function (SDA, SCL, TX, a PWM pin) rather than by position.</li>
              <li>Part missing completely? Use the stand-in from the table, or any part that does the same job, and write what you used in your README. Reviewers accept it.</li>
              <li>Still stuck after 10 minutes? Ask the tutor (button below) or another AI with your project prompt, then keep going. Don’t lose a day on one part.</li>
            </ul>
            <p className="small muted" style={{ marginTop: 6 }}>
              Found a mistake in this guide? <a href={`mailto:altrionhq@gmail.com?subject=${encodeURIComponent('Wiring guide issue: ' + kit.board)}&body=${encodeURIComponent('Project page: \nWhat didn’t match (part name / pin): \nWhat worked instead: ')}`}>Tell us</a> (or email altrionhq@gmail.com) and we’ll fix it for everyone.
            </p>
          </div>

          <p className="hw-h">Wiring doubts? Ask the tutor</p>
          <p className="small muted" style={{ marginBottom: 8 }}>
            The tutor knows this exact pin map. Wiring help isn’t limited like code: it will tell you exactly what connects where. Tip: take a screenshot of your circuit and describe each wire in your message.
          </p>
          <div className="ask-chips">
            {(kit.ask ?? []).map((q) => (
              <AskTutor key={q} label={q} text={q} />
            ))}
            <AskTutor label="I can’t find a part" text={`I can’t find this part in ${kit.sim.name}: <part name>\nI searched for: <what you typed>\n\nWhat should I search instead, or what can I use as a stand-in?`} />
            <AskTutor label="Check my wiring" text={'Here is how I wired it (part pin → board pin):\n<list every wire>\n\nWhat happens: <what you see in the simulator or Serial Monitor>\n\nIs anything wrong compared to the standard pin map?'} />
          </div>
        </div>
      </details>
    </section>
  );
}
