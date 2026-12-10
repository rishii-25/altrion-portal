import Link from 'next/link';
import Shell from '@/components/Shell';
import { TRACKS } from '@/content/projects';
import { loadCohort, STANDING_LABEL, type Standing } from '@/lib/cohort';
import { Row, Tile } from '@/components/ProgressTable';
import { cohortStart, dueDate, fmtDate } from '@/lib/schedule';
import { requireProfile } from '@/lib/session';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Progress · Altrion' };


type Filter = Standing | 'all' | 'next';
const FILTERS: Filter[] = ['all', 'behind', 'inactive', 'waiting', 'changes', 'on_track', 'completed', 'next', 'next_pending', 'not_started'];
const FILTER_LABEL = (f: Filter) => (f === 'all' ? 'All' : f === 'next' ? 'On a next project' : f === 'completed' ? 'Completed a project' : STANDING_LABEL[f]);

export default async function ProgressPage({ searchParams }: { searchParams: { q?: string; track?: string; status?: string } }) {
  const me = await requireProfile(['mentor', 'admin']);
  const { students, week } = await loadCohort();

  const count = (s: Standing) => students.filter((x) => x.standing === s).length;
  // "Completed" includes students who finished a project and have since moved on to their next one.
  const completedAny = (x: (typeof students)[number]) => x.standing === 'completed' || x.done.length > 0;
  const onNext = (x: (typeof students)[number]) => x.round > 1;
  const started = students.filter((x) => x.projectTitle).length;
  const funnel = [0, 1, 2, 3].map((i) => students.filter((x) => x.states[i] === 'approved').length);
  const maxF = Math.max(1, started);

  const q = (searchParams.q || '').trim().toLowerCase();
  const track = searchParams.track || '';
  const status = (searchParams.status || 'all') as Filter;
  const list = students.filter(
    (s) =>
      (!q || `${s.profile.full_name ?? ''} ${s.profile.email}`.toLowerCase().includes(q)) &&
      (!track || s.profile.track === track) &&
      (status === 'all' ||
        (status === 'completed' ? completedAny(s) : status === 'next' ? onNext(s) : s.standing === status))
  );

  const weekText =
    week < 0 ? `Cohort starts ${fmtDate(cohortStart())}` : week > 3 ? 'Cohort finished' : `Week ${week + 1} of 4 · due ${fmtDate(dueDate(week))}`;

  return (
    <Shell profile={me} active="/progress">
      <div className="page-head">
        <div>
          <h1>Cohort progress</h1>
          <p className="muted" style={{ marginTop: 6 }}>{weekText} · {students.length} students</p>
        </div>
        <a className="btn btn-line btn-sm" href="/api/progress-csv">Download CSV</a>
      </div>

      <div className="stack">
        <section className="tiles">
          <Tile n={students.length} label="Students" />
          <Tile n={started} label="Picked a project" />
          <Tile n={count('on_track')} label="On track" tone="ok" href="?status=on_track" />
          <Tile n={count('behind')} label="Behind schedule" tone="bad" href="?status=behind" />
          <Tile n={count('inactive')} label="Inactive 3+ days" tone="bad" href="?status=inactive" />
          <Tile n={count('waiting')} label="Waiting for a human" tone="blue" href="/mentor" />
          <Tile n={students.filter(completedAny).length} label="Completed a project" tone="ok" href="?status=completed" />
          <Tile n={students.filter(onNext).length} label="On a next project" tone="blue" href="?status=next" />
        </section>

        <section className="card">
          <h2 style={{ fontSize: 18 }}>Weeks approved</h2>
          <p className="muted small" style={{ marginTop: 4 }}>Out of {started} students who picked a project.</p>
          <div className="funnel">
            {funnel.map((n, i) => (
              <div key={i} className="funnel-row">
                <span className="funnel-l">Week {i + 1}</span>
                <span className="funnel-bar"><span style={{ width: `${(n / maxF) * 100}%` }} /></span>
                <span className="funnel-n">{n} <span className="muted">({Math.round((n / maxF) * 100)}%)</span></span>
              </div>
            ))}
          </div>
        </section>

        <section className="stack" style={{ gap: 12 }}>
          <form className="inline-form" method="get">
            <label className="field" style={{ flex: '1 1 220px' }} htmlFor="q">
              Search
              <input className="input" id="q" name="q" defaultValue={searchParams.q || ''} placeholder="Name or email" />
            </label>
            <label className="field" htmlFor="track">
              Track
              <select className="select" id="track" name="track" defaultValue={track}>
                <option value="">All tracks</option>
                {Object.entries(TRACKS).map(([id, t]) => (
                  <option key={id} value={id}>{t.name}</option>
                ))}
              </select>
            </label>
            <label className="field" htmlFor="status">
              Status
              <select className="select" id="status" name="status" defaultValue={status}>
                {FILTERS.map((f) => (
                  <option key={f} value={f}>{FILTER_LABEL(f)}</option>
                ))}
              </select>
            </label>
            <button className="btn btn-primary btn-sm" type="submit">Apply</button>
            {(q || track || status !== 'all') && <Link className="btn btn-line btn-sm" href="/progress">Clear</Link>}
          </form>
          <p className="muted small">
            Showing {list.length} of {students.length}. Week cells: ✓ approved (AI = by AI reviewer), ⏳ waiting, ✎ fixing feedback, • working, – locked.
          </p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Student</th><th>Track · project</th><th>W1</th><th>W2</th><th>W3</th><th>W4</th><th>Last score</th><th>Tutor msgs</th><th>Last active</th><th>Status</th>
                </tr>
              </thead>
              <tbody>
                {list.length === 0 && <tr><td colSpan={10} className="muted">No students match.</td></tr>}
                {list.map((s) => <Row key={s.profile.id} s={s} />)}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </Shell>
  );
}
