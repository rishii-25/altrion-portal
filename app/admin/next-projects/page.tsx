import { approveNextProject, grantNextProject, rejectNextProject } from '@/app/actions/next';
import Shell from '@/components/Shell';
import { getProject, TRACKS, type TrackId } from '@/content/projects';
import { NEXT_PRICE, type Unlock } from '@/lib/next-project';
import { requireProfile } from '@/lib/session';
import { createSupabaseAdmin } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Next projects · Altrion' };

const when = (s: string) => new Date(s).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' });
const trackName = (t: string | null) => (t ? TRACKS[t as TrackId]?.name ?? t : '—');

function TrackSelect({ id, name, value }: { id: string; name: string; value: string }) {
  return (
    <select className="select" id={id} name={name} defaultValue={value}>
      {(Object.keys(TRACKS) as TrackId[]).map((t) => (
        <option key={t} value={t}>{TRACKS[t].name}</option>
      ))}
    </select>
  );
}

export default async function NextProjects({ searchParams }: { searchParams: { msg?: string } }) {
  const me = await requireProfile(['admin']);
  const { data, error } = await createSupabaseAdmin().from('project_unlocks').select('*').order('created_at', { ascending: false }).limit(200);
  const rows = (data ?? []) as Unlock[];
  const pending = rows.filter((r) => r.status === 'pending');
  const done = rows.filter((r) => r.status !== 'pending').slice(0, 40);
  const approved = rows.filter((r) => r.status === 'approved' && r.utr).length;

  return (
    <Shell profile={me} active="/admin">
      <div className="page-head">
        <div>
          <h1>Next projects</h1>
          <p className="muted" style={{ marginTop: 6 }}>
            Students who finished a project and paid ₹{NEXT_PRICE()} for another. {pending.length} waiting · {approved} paid and approved so far (₹{approved * NEXT_PRICE()}).
          </p>
        </div>
      </div>

      <div className="stack">
        {error && <p className="alert bad">Run <b>supabase/add-next-project.sql</b> in Supabase → SQL Editor first.</p>}
        {searchParams.msg && <p className="alert ok">{searchParams.msg}</p>}

        <section className="stack">
          <h2 style={{ fontSize: 20 }}>Waiting for you ({pending.length})</h2>
          <p className="muted small">Check each UTR in your UPI app (the amount and name should match), then approve. You can change the track before approving.</p>
          {pending.length === 0 && <p className="card muted">No requests waiting.</p>}
          {pending.map((r) => (
            <article key={r.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                <div>
                  <b style={{ fontSize: 17 }}>{r.full_name || r.email}</b>
                  <p className="small muted">{r.email} · sent {when(r.created_at)}</p>
                </div>
                <span className="badge blue">Project {r.round ?? 2}</span>
              </div>
              <div className="kv" style={{ marginTop: 12 }}>
                <strong>UTR / reference</strong><span style={{ fontFamily: 'monospace', fontSize: 15 }}>{r.utr}</span>
                <strong>Name on UPI</strong><span>{r.payer_name}</span>
                <strong>Finished</strong><span>{getProject(r.completed_project)?.title ?? r.completed_project}</span>
                <strong>Wants</strong><span>{trackName(r.requested_track)}</span>
              </div>
              <form action={approveNextProject} className="inline-form" style={{ marginTop: 14 }}>
                <input type="hidden" name="id" value={r.id} />
                <label className="field" style={{ flex: '1 1 200px' }} htmlFor={`t-${r.id}`}>
                  Track for the next project
                  <TrackSelect id={`t-${r.id}`} name="track" value={r.requested_track ?? 'vlsi'} />
                </label>
                <button className="btn btn-primary" type="submit">Approve and unlock</button>
              </form>
              <form action={rejectNextProject} className="inline-form" style={{ marginTop: 8 }}>
                <input type="hidden" name="id" value={r.id} />
                <label className="field" style={{ flex: '3 1 260px' }} htmlFor={`r-${r.id}`}>
                  Reason (optional, sent to the student)
                  <input className="input" id={`r-${r.id}`} name="reason" placeholder="e.g. No payment found with this UTR" maxLength={300} />
                </label>
                <button className="btn btn-line" type="submit">Reject</button>
              </form>
            </article>
          ))}
        </section>

        <section className="card">
          <h2 style={{ fontSize: 20, marginBottom: 6 }}>Give a next project directly</h2>
          <p className="muted small" style={{ marginBottom: 14 }}>For someone who paid another way, or as a reward. They must have signed in to the portal once. Their finished project and certificate stay; they pick a new project in the track you choose.</p>
          <form action={grantNextProject} className="inline-form">
            <label className="field" style={{ flex: '2 1 240px' }} htmlFor="g-email">
              Student email
              <input className="input" id="g-email" name="email" type="email" required placeholder="student@gmail.com" />
            </label>
            <label className="field" style={{ flex: '1 1 180px' }} htmlFor="g-track">
              Track
              <TrackSelect id="g-track" name="track" value="vlsi" />
            </label>
            <button className="btn btn-primary" type="submit">Unlock</button>
          </form>
        </section>

        {done.length > 0 && (
          <section className="stack">
            <h2 style={{ fontSize: 20 }}>Handled</h2>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Student</th><th>UTR</th><th>Track</th><th>Status</th><th>When</th></tr></thead>
                <tbody>
                  {done.map((r) => (
                    <tr key={r.id}>
                      <td><b>{r.full_name || r.email}</b><br /><span className="small muted">{r.email}</span></td>
                      <td style={{ fontFamily: 'monospace' }}>{r.utr ?? 'given directly'}</td>
                      <td>{trackName(r.track ?? r.requested_track)}</td>
                      <td><span className={`badge ${r.status === 'approved' ? 'ok' : 'bad'}`}>{r.status === 'approved' ? 'Approved' : 'Rejected'}</span>{r.note ? <><br /><span className="small muted">{r.note}</span></> : null}</td>
                      <td className="small">{r.decided_at ? when(r.decided_at) : when(r.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    </Shell>
  );
}
