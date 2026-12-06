import { approveSelected, overrideApprove, resolveFlag, reviewMilestone, runAiReviews } from '@/app/actions/staff';
import AutoReview from '@/components/AutoReview';
import CheckAll from '@/components/CheckAll';
import { PASS, studentComment, type AiReview, aiWaiting as isAiWaiting } from '@/lib/review';
import Shell from '@/components/Shell';
import { getProject, TRACKS, type TrackId } from '@/content/projects';
import { summarize, type ProgressRow } from '@/lib/progress';
import { requireProfile, type Profile } from '@/lib/session';
import { createSupabaseAdmin } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

function ago(iso: string | null): string {
  if (!iso) return 'never';
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  if (days <= 0) return 'today';
  if (days === 1) return 'yesterday';
  return `${days} days ago`;
}

// The "Run AI reviews" button can take up to a minute.
export const maxDuration = 60;

export default async function MentorPage() {
  const me = await requireProfile(['mentor', 'admin']);
  const admin = createSupabaseAdmin();
  const [studentsRes, progressRes, flagsRes] = await Promise.all([
    admin.from('profiles').select('*').eq('role', 'student').order('full_name'),
    admin.from('progress').select('*').order('submitted_at', { ascending: true }),
    admin.from('flags').select('*').eq('resolved', false).order('created_at', { ascending: false }),
  ]);
  const students = (studentsRes.data ?? []) as Profile[];
  const rows = (progressRes.data ?? []) as (ProgressRow & { ai_reviewed_at?: string | null })[];
  const flags = flagsRes.data ?? [];
  type Row = ProgressRow & { ai_reviewed_at?: string | null };
  const byId = new Map(students.map((s) => [s.id, s]));
  // Human queue: what the AI left for a person (unclear, risky, or the student asked for a mentor).
  const pending = rows
    .filter((r) => r.status === 'submitted')
    .sort((a, b) => Number(!!b.human_requested) - Number(!!a.human_requested) || a.submitted_at.localeCompare(b.submitted_at));
  const aiWaiting = pending.filter((r) => isAiWaiting(r)).length;
  const pass = PASS();
  const ai = (r: Row) => r.ai_review as AiReview | null;
  const scored = (r: Row) => Boolean(r.ai_reviewed_at) && typeof r.ai_score === 'number' && !r.human_requested && !ai(r)?.concerns;
  const missing = (r: Row) => Boolean(ai(r)?.checklist?.some((c) => c.status === 'missing'));
  const ready = pending.filter((r) => scored(r) && (r.ai_score as number) >= pass && !missing(r));
  const needsWork = pending.filter((r) => scored(r) && !ready.includes(r));
  const flagged = pending.filter((r) => r.ai_reviewed_at && !ready.includes(r) && !needsWork.includes(r)).concat(pending.filter((r) => !r.ai_reviewed_at && r.human_requested));
  const label = (r: Row) => {
    const s = byId.get(r.user_id);
    const project = getProject(r.project_id);
    return { who: s?.full_name || s?.email || 'Student', project: project?.title ?? r.project_id, week: `Week ${r.milestone_index + 1}: ${project?.milestones[r.milestone_index]?.title ?? ''}` };
  };
  // Sent back automatically by the AI in the last 14 days, lowest scores first, so a mentor can double-check them.
  const sentBack = rows
    .filter((r) => r.status === 'changes_requested' && r.reviewed_by_ai && r.reviewed_at && Date.now() - new Date(r.reviewed_at).getTime() < 14 * 86400000)
    .sort((a, b) => (a.ai_score ?? 0) - (b.ai_score ?? 0));
  const aiToday = rows.filter((r) => r.reviewed_by_ai && r.reviewed_at && Date.now() - new Date(r.reviewed_at).getTime() < 86400000).length;

  return (
    <Shell profile={me} active="/mentor">
      <div className="page-head">
        <div>
          <h1>Students</h1>
          <p className="muted" style={{ marginTop: 6 }}>
            {students.length} students · {pending.length} submissions waiting · {aiToday} handled by the AI reviewer in the last 24 h · {flags.length} open flags
          </p>
        </div>
      </div>

      <div className="stack">
        <section className="stack">
          <h2 style={{ fontSize: 20 }}>Reviews</h2>
          <p className="muted small">
            The AI reviewer scores every submission out of 100. <b>{pass} or more</b> with no missing task → ready for your one-click approval. <b>Below {pass}</b> → you see what’s missing and send the student the AI’s fix list (edit it if you like). Anything flagged goes to the bottom for a careful look.
          </p>
          <div className="rv-tiles">
            <a href="#ready" className="rv-tile ok"><b>{ready.length}</b><span>Ready to approve ({pass}+)</span></a>
            <a href="#needs-work" className="rv-tile warn"><b>{needsWork.length}</b><span>Needs work (below {pass})</span></a>
            <a href="#flagged" className="rv-tile bad"><b>{flagged.length}</b><span>Flagged: check yourself</span></a>
            <span className="rv-tile"><b>{aiWaiting}</b><span>Waiting for the AI</span></span>
          </div>
          <AutoReview waiting={aiWaiting > 0} staff />
          {aiWaiting > 0 && (
            <form action={runAiReviews} className="alert info" style={{ display: 'flex', gap: 12, alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}>
              <span>{aiWaiting} submission{aiWaiting === 1 ? ' is' : 's are'} still waiting for the AI reviewer (Gemini was busy, or they just came in). They run automatically when this page opens; you can also run them now.</span>
              <button className="btn btn-primary btn-sm" type="submit">Run AI reviews now</button>
            </form>
          )}
        </section>

        <section id="ready" className="stack">
          <h2 style={{ fontSize: 20 }}>Ready to approve <span className="badge ok">AI score {pass}+</span></h2>
          {ready.length === 0 ? (
            <p className="card muted">Nothing here right now.</p>
          ) : (
            <form id="ready-form" action={approveSelected} className="card rv-ready">
              <div className="rv-ready-head">
                <CheckAll form="ready-form" name="ids" />
                <button className="btn btn-primary btn-sm" type="submit">Approve selected</button>
              </div>
              <ul className="rv-list">
                {ready.map((r) => {
                  const l = label(r);
                  return (
                    <li key={r.id}>
                      <label className="rv-row">
                        <input type="checkbox" name="ids" value={r.id} defaultChecked />
                        <span className="rv-score ok">{r.ai_score}</span>
                        <span className="rv-main">
                          <b>{l.who}</b>
                          <span>{l.project} · {l.week}</span>
                          <span className="muted small">{ai(r)?.strengths?.[0] || ai(r)?.feedback?.slice(0, 140)}</span>
                        </span>
                      </label>
                      <span className="rv-acts">
                        <a className="small" href={r.evidence_url} target="_blank" rel="noreferrer">Open GitHub</a>
                        <details className="rv-change">
                          <summary className="small">Request changes instead</summary>
                          <textarea className="textarea" form={`rc-${r.id}`} name="comment" rows={4} required defaultValue={ai(r) ? studentComment(ai(r) as AiReview) : ''} />
                          <button className="btn btn-line btn-sm" form={`rc-${r.id}`} type="submit">Send: needs changes</button>
                        </details>
                      </span>
                    </li>
                  );
                })}
              </ul>
              <p className="small muted">Approving sends each student the AI’s feedback as your comment and unlocks their next week (Week 4 unlocks the certificate). Up to 40 per click. Not sure about one? Untick it, open its GitHub, and use “Request changes instead” on that row.</p>
            </form>
          )}
          {ready.map((r) => (
            <form key={r.id} id={`rc-${r.id}`} action={reviewMilestone} hidden>
              <input type="hidden" name="id" value={r.id} />
              <input type="hidden" name="decision" value="changes_requested" />
            </form>
          ))}
        </section>

        <section id="needs-work" className="stack">
          <h2 style={{ fontSize: 20 }}>Needs work <span className="badge warn">AI score below {pass}</span></h2>
          {needsWork.length === 0 && <p className="card muted">Nothing here right now.</p>}
          {needsWork.map((r) => {
            const l = label(r);
            const a = ai(r);
            return (
              <div key={r.id} className="card">
                <div className="ms-head">
                  <div>
                    <p className="muted small">{l.who} · {l.project}</p>
                    <h3 style={{ fontSize: 18, marginTop: 2 }}>{l.week}</h3>
                  </div>
                  <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <span className="rv-score warn">{r.ai_score}</span>
                    <span className="badge blue">Submitted {ago(r.submitted_at)}</span>
                  </span>
                </div>
                {!!a?.checklist?.length && (
                  <ul className="ai-check">
                    {a.checklist.map((c, k) => (
                      <li key={k}><span className={`badge ${c.status === 'done' ? 'ok' : c.status === 'partial' ? 'warn' : 'bad'}`}>{c.status}</span> {c.task} <span className="muted">{c.evidence}</span></li>
                    ))}
                  </ul>
                )}
                <p style={{ marginTop: 8 }}><a href={r.evidence_url} target="_blank" rel="noreferrer">{r.evidence_url}</a></p>
                {r.note && <p className="small muted" style={{ marginTop: 4 }}>Student’s note: {r.note}</p>}
                <form action={reviewMilestone} className="stack" style={{ marginTop: 12 }}>
                  <input type="hidden" name="id" value={r.id} />
                  <label className="field" htmlFor={`c-${r.id}`}>
                    Message to the student (the AI’s fix list; edit or add your own suggestions)
                    <textarea className="textarea" id={`c-${r.id}`} name="comment" rows={6} defaultValue={a ? studentComment(a) : ''} />
                  </label>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button className="btn btn-primary btn-sm" name="decision" value="changes_requested" type="submit">Send: needs changes</button>
                    <button className="btn btn-line btn-sm" name="decision" value="approved" type="submit">Approve anyway</button>
                  </div>
                </form>
              </div>
            );
          })}
        </section>

        <section id="flagged" className="stack">
          <h2 style={{ fontSize: 20 }}>Flagged: check these yourself</h2>
          <p className="muted small">Same GitHub link as another student, text that tried to instruct the AI, a student who asked for a mentor, or a submission the AI couldn’t read.</p>
          {flagged.length === 0 && <p className="card muted">Nothing flagged.</p>}
          {flagged.map((r) => {
            const s = byId.get(r.user_id);
            const project = getProject(r.project_id);
            const m = project?.milestones[r.milestone_index];
            return (
              <div key={r.id} className="card">
                <div className="ms-head">
                  <div>
                    <p className="muted small">{s?.full_name || s?.email} · {project?.title}</p>
                    <h3 style={{ fontSize: 18, marginTop: 2 }}>Week {r.milestone_index + 1}: {m?.title}</h3>
                  </div>
                  <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {r.human_requested && <span className="badge warn">Student asked for a mentor</span>}
                    {!r.ai_reviewed_at && <span className="badge">AI review pending</span>}
                    <span className="badge blue">Submitted {ago(r.submitted_at)}</span>
                  </span>
                </div>
                {r.ai_review && (
                  <div className="ai-box">
                    <p className="small">
                      <strong>AI suggestion:</strong>{' '}
                      <span className={`badge ${r.ai_verdict === 'approve' ? 'ok' : r.ai_verdict === 'changes' ? 'bad' : 'warn'}`}>
                        {r.ai_verdict === 'approve' ? 'Approve' : r.ai_verdict === 'changes' ? 'Request changes' : 'Unsure'}
                        {typeof r.ai_score === 'number' ? ` · ${r.ai_score}/100` : ''}
                      </span>
                      {(r.ai_review as { key?: string }).key && (
                        <span className="muted"> · ran on {(r.ai_review as { key?: string }).key === 'student' ? 'the student’s key' : 'Altrion’s key'}</span>
                      )}
                    </p>
                    {r.ai_review.concerns && <p className="alert bad small" style={{ marginTop: 8 }}><strong>Concern:</strong> {r.ai_review.concerns}</p>}
                    {!!r.ai_review.checklist?.length && (
                      <ul className="ai-check">
                        {r.ai_review.checklist.map((c, k) => (
                          <li key={k}><span className={`badge ${c.status === 'done' ? 'ok' : c.status === 'partial' ? 'warn' : 'bad'}`}>{c.status}</span> {c.task} <span className="muted">{c.evidence}</span></li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
                <p className="small muted" style={{ marginTop: 8 }}><strong>Expected:</strong> {m?.deliverable}</p>
                <p style={{ marginTop: 8 }}><a href={r.evidence_url} target="_blank" rel="noreferrer">{r.evidence_url}</a></p>
                {r.note && <p style={{ marginTop: 6 }}>{r.note}</p>}
                <form action={reviewMilestone} className="inline-form" style={{ marginTop: 14 }}>
                  <input type="hidden" name="id" value={r.id} />
                  <label className="field" style={{ flex: '1 1 280px' }} htmlFor={`c-${r.id}`}>
                    Comment (required when requesting changes)
                    <input className="input" id={`c-${r.id}`} name="comment" placeholder="What is good, what to fix" defaultValue={r.ai_review?.feedback || ''} />
                  </label>
                  <button className="btn btn-primary btn-sm" name="decision" value="approved" type="submit">Approve</button>
                  <button className="btn btn-line btn-sm" name="decision" value="changes_requested" type="submit">Request changes</button>
                </form>
              </div>
            );
          })}
        </section>

        <section id="sent-back" className="stack">
          <h2 style={{ fontSize: 20 }}>Sent back by the AI <span className="badge bad">{sentBack.length}</span></h2>
          <p className="muted small">Submissions the AI returned with feedback in the last 14 days, lowest score first. Open one to see exactly what the AI said. If you think it was too strict, approve it anyway: the student gets an email and their next week unlocks.</p>
          {sentBack.length === 0 && <p className="card muted">Nothing sent back recently.</p>}
          {sentBack.map((r) => {
            const s = byId.get(r.user_id);
            const project = getProject(r.project_id);
            const m = project?.milestones[r.milestone_index];
            const a = ai(r);
            return (
              <details key={r.id} className="card">
                <summary style={{ cursor: 'pointer', display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
                  <span>
                    <b>{s?.full_name || s?.email}</b> <span className="muted small">· {project?.title} · Week {r.milestone_index + 1}</span>
                  </span>
                  <span style={{ display: 'flex', gap: 6 }}>
                    <span className="badge bad">{typeof r.ai_score === 'number' ? `${r.ai_score}/100` : 'sent back'}</span>
                    <span className="badge">{ago(r.reviewed_at)}</span>
                  </span>
                </summary>
                <div style={{ marginTop: 12 }}>
                  {a && (
                    <div className="ai-box">
                      {!!a.checklist?.length && (
                        <ul className="ai-check">
                          {a.checklist.map((c, k) => (
                            <li key={k}><span className={`badge ${c.status === 'done' ? 'ok' : c.status === 'partial' ? 'warn' : 'bad'}`}>{c.status}</span> {c.task} <span className="muted">{c.evidence}</span></li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                  <p className="small muted" style={{ marginTop: 8 }}><strong>Expected:</strong> {m?.deliverable}</p>
                  <p style={{ marginTop: 8 }}><a href={r.evidence_url} target="_blank" rel="noreferrer">{r.evidence_url}</a></p>
                  {r.note && <p style={{ marginTop: 6 }}><span className="muted small">Student’s note:</span> {r.note}</p>}
                  {r.mentor_comment && (
                    <div style={{ marginTop: 10 }}>
                      <p className="small muted">What the student was told:</p>
                      <pre className="small" style={{ whiteSpace: 'pre-wrap', margin: '6px 0 0', padding: 12, borderRadius: 10, background: 'var(--surface2)', font: 'inherit' }}>{r.mentor_comment}</pre>
                    </div>
                  )}
                  <form action={overrideApprove} className="inline-form" style={{ marginTop: 14 }}>
                    <input type="hidden" name="id" value={r.id} />
                    <label className="field" style={{ flex: '1 1 280px' }} htmlFor={`ov-${r.id}`}>
                      Note to the student (optional)
                      <input className="input" id={`ov-${r.id}`} name="comment" placeholder="e.g. Good work: approved after a mentor review. Add client screenshots next time." />
                    </label>
                    <button className="btn btn-primary btn-sm" type="submit">Approve anyway</button>
                  </form>
                </div>
              </details>
            );
          })}
        </section>

        <section className="stack">
          <h2 style={{ fontSize: 20 }}>Flags from the tutor</h2>
          {flags.length === 0 && <p className="card muted">No open flags.</p>}
          {flags.length > 0 && (
            <div className="table-wrap">
              <table>
                <thead><tr><th>Student</th><th>Type</th><th>Detail</th><th>Raised</th><th></th></tr></thead>
                <tbody>
                  {flags.map((f) => {
                    const s = byId.get(f.user_id);
                    return (
                      <tr key={f.id}>
                        <td>{s?.full_name || s?.email}</td>
                        <td><span className={`badge ${f.kind === 'stuck' ? 'warn' : 'bad'}`}>{f.kind === 'stuck' ? 'Stuck' : 'Inactive'}</span></td>
                        <td>{f.detail}</td>
                        <td style={{ whiteSpace: 'nowrap' }}>{ago(f.created_at)}</td>
                        <td>
                          <form action={resolveFlag}>
                            <input type="hidden" name="id" value={f.id} />
                            <button className="btn btn-line btn-sm" type="submit">Mark resolved</button>
                          </form>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="stack">
          <h2 style={{ fontSize: 20 }}>All students</h2>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Student</th><th>Track</th><th>Project</th><th>Progress</th><th>Last active</th></tr></thead>
              <tbody>
                {students.length === 0 && (
                  <tr><td colSpan={5} className="muted">No students yet. Add approved emails on the Admin page.</td></tr>
                )}
                {students.map((s) => {
                  const project = getProject(s.project_id);
                  const sum = summarize(rows.filter((r) => r.user_id === s.id && r.project_id === s.project_id));
                  const submitted = sum.states.filter((x) => x === 'submitted').length;
                  return (
                    <tr key={s.id}>
                      <td><strong>{s.full_name || '—'}</strong><br /><span className="muted small">{s.email}</span></td>
                      <td>{s.track ? TRACKS[s.track as TrackId].name : '—'}</td>
                      <td>{project?.title || <span className="muted">Not chosen</span>}</td>
                      <td style={{ whiteSpace: 'nowrap' }}>{project ? `${sum.approved}/4 approved${submitted ? `, ${submitted} waiting` : ''}` : '—'}</td>
                      <td style={{ whiteSpace: 'nowrap' }}>{ago(s.last_active_at)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </Shell>
  );
}
