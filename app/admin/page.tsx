import { allowLate, bulkAllowlist, removeAllowlist, resetProject, saveAllowlist } from '@/app/actions/staff';
import Shell from '@/components/Shell';
import { getProject, TRACKS, type TrackId } from '@/content/projects';
import { requireProfile, type Profile } from '@/lib/session';
import { createSupabaseAdmin } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

type Entry = { email: string; full_name: string | null; role: string; track: string | null; created_at: string };

const MESSAGES: Record<string, { cls: string; text: string }> = {
  saved: { cls: 'ok', text: 'Saved. They can now sign in with that email.' },
  late: { cls: 'ok', text: 'Extension granted. That student can now submit their late weeks until the date you set.' },
  nostudent: { cls: 'bad', text: 'No student has signed in with that email yet.' },
  invalid: { cls: 'bad', text: 'Check the email address and role.' },
  track: { cls: 'bad', text: 'Students need a track.' },
  file: { cls: 'bad', text: 'That file is too large. Upload a CSV under 2 MB.' },
};

export default async function AdminPage({ searchParams }: { searchParams: { saved?: string; late?: string; error?: string; bulk?: string; skipped?: string; q?: string; who?: string } }) {
  const me = await requireProfile(['admin']);
  const admin = createSupabaseAdmin();
  const today = new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);
  const [listRes, profilesRes, usageRes] = await Promise.all([
    admin.from('allowlist').select('*').order('created_at', { ascending: false }),
    admin.from('profiles').select('*'),
    admin.from('usage_daily').select('count').eq('day', today),
  ]);
  const list = (listRes.data ?? []) as Entry[];
  const profiles = new Map(((profilesRes.data ?? []) as Profile[]).map((p) => [p.email, p]));
  const q = (searchParams.q ?? '').trim().toLowerCase();
  const who = searchParams.who ?? '';
  const shown = list.filter((e) => {
    if (q && !`${e.full_name ?? ''} ${e.email} ${e.track ?? ''}`.toLowerCase().includes(q)) return false;
    if (who === 'in' && !profiles.has(e.email)) return false;
    if (who === 'out' && profiles.has(e.email)) return false;
    if (who === 'students' && e.role !== 'student') return false;
    if (who === 'staff' && e.role === 'student') return false;
    return true;
  });
  const signedIn = list.filter((e) => profiles.has(e.email)).length;
  const { count: nextPending } = await admin.from('project_unlocks').select('id', { count: 'exact', head: true }).eq('status', 'pending');
  const messagesToday = (usageRes.data ?? []).reduce((a, r) => a + (r.count as number), 0);
  const notice = searchParams.bulk !== undefined
    ? {
        cls: Number(searchParams.skipped) > 0 ? 'info' : 'ok',
        text: `Approved ${Number(searchParams.bulk) || 0} students.${Number(searchParams.skipped) > 0 ? ` Skipped ${searchParams.skipped} rows with no email or track: add those one by one above.` : ''}`,
      }
    : searchParams.saved ? MESSAGES.saved : searchParams.late ? MESSAGES.late : searchParams.error ? MESSAGES[searchParams.error] : null;

  return (
    <Shell profile={me} active="/admin">
      <div className="page-head">
        <div>
          <h1>Admin</h1>
          <p className="muted" style={{ marginTop: 6 }}>
            {list.length} approved people · {messagesToday} tutor messages today
          </p>
        </div>
      </div>

      <div className="stack">
        {(nextPending ?? 0) > 0 && (
          <a className="alert info" href="/admin/next-projects" style={{ display: 'block', textDecoration: 'none' }}>
            <b>{nextPending} next-project payment{nextPending === 1 ? '' : 's'} waiting.</b> Check the UTR and unlock →
          </a>
        )}
        <section className="card">
          <h2 style={{ fontSize: 20, marginBottom: 6 }}>Allow a late submission</h2>
          <p className="muted small" style={{ marginBottom: 14 }}>Once a week's deadline passes, that week is locked for students who hadn't submitted it. Grant an extension only to students who ask you.</p>
          <form action={allowLate} className="inline-form">
            <label className="field" style={{ flex: '2 1 260px' }} htmlFor="l-email">
              Student's sign-in email
              <input className="input" id="l-email" name="email" type="email" required placeholder="student@gmail.com" />
            </label>
            <label className="field" style={{ flex: '1 1 120px' }} htmlFor="l-days">
              Extra days
              <input className="input" id="l-days" name="days" type="number" min={1} max={30} defaultValue={3} required />
            </label>
            <button className="btn btn-primary" type="submit">Allow</button>
          </form>
        </section>

        <section className="card">
          <h2 style={{ fontSize: 20, marginBottom: 6 }}>Approve someone</h2>
          <p className="muted small" style={{ marginBottom: 14 }}>Only emails on this list can sign in. Saving an existing email updates their role and track.</p>
          <form action={saveAllowlist} className="inline-form">
            <label className="field" style={{ flex: '2 1 220px' }} htmlFor="a-email">
              Email
              <input className="input" id="a-email" name="email" type="email" required placeholder="student@college.edu" />
            </label>
            <label className="field" style={{ flex: '2 1 180px' }} htmlFor="a-name">
              Full name
              <input className="input" id="a-name" name="full_name" placeholder="Ravi Kumar" />
            </label>
            <label className="field" style={{ flex: '1 1 130px' }} htmlFor="a-role">
              Role
              <select className="select" id="a-role" name="role" defaultValue="student">
                <option value="student">Student</option>
                <option value="mentor">Mentor</option>
                <option value="admin">Admin</option>
              </select>
            </label>
            <label className="field" style={{ flex: '1 1 160px' }} htmlFor="a-track">
              Track (students)
              <select className="select" id="a-track" name="track" defaultValue="">
                <option value="">None</option>
                {(Object.keys(TRACKS) as TrackId[]).map((t) => (
                  <option key={t} value={t}>{TRACKS[t].name}</option>
                ))}
              </select>
            </label>
            <button className="btn btn-primary" type="submit">Save</button>
          </form>
          {notice && <p className={`alert ${notice.cls}`} style={{ marginTop: 12 }}>{notice.text}</p>}
        </section>

        <section className="card">
          <h2 style={{ fontSize: 20, marginBottom: 6 }}>Approve many students at once</h2>
          <p className="muted small" style={{ marginBottom: 14 }}>
            Upload a CSV file with columns <b>Name, Email, Track</b> (Track: Machine Learning, VLSI, Robotics, Embedded Systems or Electric Vehicles),
            or paste rows copied from the responses sheet. Existing students are updated, not duplicated.
          </p>
          <form action={bulkAllowlist} className="stack" style={{ gap: 12 }}>
            <label className="field" htmlFor="bulk-file">
              CSV file
              <input className="input" id="bulk-file" name="file" type="file" accept=".csv,text/csv" style={{ paddingTop: 10 }} />
            </label>
            <p className="small muted">From Google Sheets or Excel: File → Download / Save as → CSV.</p>
            <label className="field" htmlFor="bulk-rows">
              Or paste rows
              <textarea className="textarea" id="bulk-rows" name="rows" rows={4} placeholder="Paste rows here" style={{ fontFamily: 'ui-monospace, Menlo, Consolas, monospace', fontSize: 13 }} />
            </label>
            <div><button className="btn btn-primary" type="submit">Approve all</button></div>
          </form>
        </section>

        <section className="stack">
          <h2 style={{ fontSize: 20 }}>Approved people</h2>
          <form method="get" className="inline-form">
            <label className="field" style={{ flex: '3 1 260px' }} htmlFor="s-q">
              Search
              <input className="input" id="s-q" name="q" defaultValue={searchParams.q ?? ''} placeholder="Name, email or track" />
            </label>
            <label className="field" style={{ flex: '1 1 170px' }} htmlFor="s-who">
              Show
              <select className="select" id="s-who" name="who" defaultValue={who}>
                <option value="">Everyone</option>
                <option value="in">Signed in</option>
                <option value="out">Not signed in yet</option>
                <option value="students">Students only</option>
                <option value="staff">Mentors and admins</option>
              </select>
            </label>
            <button className="btn btn-primary" type="submit">Search</button>
            {(q || who) && <a className="btn btn-line" href="/admin">Clear</a>}
          </form>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
            <p className="muted small">Showing {shown.length} of {list.length} · {signedIn} signed in</p>
            <a className="btn btn-line btn-sm" href={`/api/allowlist-csv${q || who ? `?${new URLSearchParams({ ...(q ? { q: searchParams.q ?? '' } : {}), ...(who ? { who } : {}) })}` : ''}`}>
              {q || who ? `Download these ${shown.length} (CSV)` : 'Download list (CSV)'}
            </a>
          </div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Person</th><th>Role</th><th>Track</th><th>Project</th><th>Signed in</th><th></th></tr></thead>
              <tbody>
                {list.length === 0 && (
                  <tr><td colSpan={6} className="muted">No one yet. Approve your first student above.</td></tr>
                )}
                {list.length > 0 && shown.length === 0 && (
                  <tr><td colSpan={6} className="muted">No one matches. Check the spelling or clear the search.</td></tr>
                )}
                {shown.map((e) => {
                  const p = profiles.get(e.email);
                  const project = getProject(p?.project_id);
                  return (
                    <tr key={e.email}>
                      <td><strong>{e.full_name || '—'}</strong><br /><span className="muted small">{e.email}</span></td>
                      <td style={{ textTransform: 'capitalize' }}>{e.role}</td>
                      <td>{e.track ? TRACKS[e.track as TrackId].name : '—'}</td>
                      <td>
                        {project ? (
                          <>
                            {project.title}
                            <form action={resetProject} style={{ marginTop: 6 }}>
                              <input type="hidden" name="user_id" value={p!.id} />
                              <button className="btn btn-line btn-sm" type="submit">Let them re-pick</button>
                            </form>
                          </>
                        ) : '—'}
                      </td>
                      <td>{p ? <span className="badge ok">Yes</span> : <span className="badge">Not yet</span>}</td>
                      <td>
                        {e.email !== me.email && (
                          <form action={removeAllowlist}>
                            <input type="hidden" name="email" value={e.email} />
                            <button className="btn btn-line btn-sm" type="submit">Remove access</button>
                          </form>
                        )}
                      </td>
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
