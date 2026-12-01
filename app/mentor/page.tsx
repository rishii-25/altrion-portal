import { resolveFlag, reviewMilestone } from '@/app/actions/staff';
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

export default async function MentorPage() {
  const me = await requireProfile(['mentor', 'admin']);
  const admin = createSupabaseAdmin();
  const [studentsRes, progressRes, flagsRes] = await Promise.all([
    admin.from('profiles').select('*').eq('role', 'student').order('full_name'),
    admin.from('progress').select('*').order('submitted_at', { ascending: true }),
    admin.from('flags').select('*').eq('resolved', false).order('created_at', { ascending: false }),
  ]);
  const students = (studentsRes.data ?? []) as Profile[];
  const rows = (progressRes.data ?? []) as ProgressRow[];
  const flags = flagsRes.data ?? [];
  const byId = new Map(students.map((s) => [s.id, s]));
  const pending = rows.filter((r) => r.status === 'submitted');

  return (
    <Shell profile={me} active="/mentor">
      <div className="page-head">
        <div>
          <h1>Students</h1>
          <p className="muted" style={{ marginTop: 6 }}>
            {students.length} students · {pending.length} submissions to review · {flags.length} open flags
          </p>
        </div>
      </div>

      <div className="stack">
        <section className="stack">
          <h2 style={{ fontSize: 20 }}>Waiting for your review</h2>
          {pending.length === 0 && <p className="card muted">Nothing to review right now.</p>}
          {pending.map((r) => {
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
                  <span className="badge blue">Submitted {ago(r.submitted_at)}</span>
                </div>
                <p className="small muted" style={{ marginTop: 8 }}><strong>Expected:</strong> {m?.deliverable}</p>
                <p style={{ marginTop: 8 }}><a href={r.evidence_url} target="_blank" rel="noreferrer">{r.evidence_url}</a></p>
                {r.note && <p style={{ marginTop: 6 }}>{r.note}</p>}
                <form action={reviewMilestone} className="inline-form" style={{ marginTop: 14 }}>
                  <input type="hidden" name="id" value={r.id} />
                  <label className="field" style={{ flex: '1 1 280px' }} htmlFor={`c-${r.id}`}>
                    Comment (required when requesting changes)
                    <input className="input" id={`c-${r.id}`} name="comment" placeholder="What is good, what to fix" />
                  </label>
                  <button className="btn btn-primary btn-sm" name="decision" value="approved" type="submit">Approve</button>
                  <button className="btn btn-line btn-sm" name="decision" value="changes_requested" type="submit">Request changes</button>
                </form>
              </div>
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
