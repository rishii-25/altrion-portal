import Link from 'next/link';
import Shell from '@/components/Shell';
import { getProject, TRACKS, type TrackId } from '@/content/projects';
import type { ProgressRow } from '@/lib/progress';
import { finalDeadline, fmtDate } from '@/lib/schedule';
import { requireProfile, type Profile } from '@/lib/session';
import { createSupabaseAdmin } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Leaderboard · Altrion' };

type Entry = {
  id: string;
  name: string;
  track: string;
  completed: number;
  currentTitle: string | null;
  currentWeeks: number;
};

/** The student's name without single-letter initials, at most two words (e.g. "S Reddy Umesh" → "Reddy Umesh"). */
function displayName(full: string | null, email: string): string {
  const words = (full || email.split('@')[0]).trim().split(/\s+/).filter(Boolean);
  const real = words.filter((w) => w.replace(/\./g, '').length > 1);
  return (real.length ? real : words).slice(0, 2).join(' ') || 'Student';
}

async function loadBoard(): Promise<Entry[]> {
  const admin = createSupabaseAdmin();
  const [p, r] = await Promise.all([
    admin.from('profiles').select('id, email, full_name, track, project_id').eq('role', 'student'),
    admin.from('progress').select('user_id, project_id, milestone_index, status').eq('status', 'approved'),
  ]);
  const profiles = (p.data ?? []) as Pick<Profile, 'id' | 'email' | 'full_name' | 'track' | 'project_id'>[];
  const rows = (r.data ?? []) as Pick<ProgressRow, 'user_id' | 'project_id' | 'milestone_index' | 'status'>[];

  // Approved weeks per student per project.
  const weeks = new Map<string, Map<string, Set<number>>>();
  for (const row of rows) {
    const byProject = weeks.get(row.user_id) ?? new Map<string, Set<number>>();
    const set = byProject.get(row.project_id) ?? new Set<number>();
    set.add(row.milestone_index);
    byProject.set(row.project_id, set);
    weeks.set(row.user_id, byProject);
  }

  return profiles
    .map((s) => {
      const mine = weeks.get(s.id) ?? new Map<string, Set<number>>();
      const completed = [...mine.values()].filter((w) => w.size >= 4).length;
      const current = s.project_id ? getProject(s.project_id) : null;
      const currentWeeks = s.project_id ? mine.get(s.project_id)?.size ?? 0 : 0;
      const currentDone = currentWeeks >= 4;
      return {
        id: s.id,
        name: displayName(s.full_name, s.email),
        track: s.track ? TRACKS[s.track as TrackId]?.name ?? s.track : '—',
        completed,
        currentTitle: current && !currentDone ? current.title : null,
        currentWeeks: currentDone ? 0 : currentWeeks,
      };
    })
    .filter((e) => e.completed > 0 || e.currentWeeks > 0)
    // More projects completed first; then students already building their next project; then progress on it.
    .sort(
      (a, b) =>
        b.completed - a.completed ||
        Number(!!b.currentTitle) - Number(!!a.currentTitle) ||
        b.currentWeeks - a.currentWeeks ||
        a.name.localeCompare(b.name)
    );
}

const MEDAL = ['🥇', '🥈', '🥉'];

export default async function LeaderboardPage() {
  const me = await requireProfile();
  const board = await loadBoard();
  const total = board.reduce((n, e) => n + e.completed, 0);
  const myIndex = board.findIndex((e) => e.id === me.id);
  const mine = myIndex >= 0 ? board[myIndex] : null;
  const top = board.slice(0, 50);
  const deadline = fmtDate(finalDeadline());
  const ctaHref = mine && mine.completed > 0 && !mine.currentTitle ? '/next-project' : '/project';

  return (
    <Shell profile={me} active="/leaderboard">
      <div className="page-head">
        <div>
          <h1>Leaderboard</h1>
          <p className="muted" style={{ marginTop: 6 }}>Students ranked by projects completed in Winter Cohort 01.</p>
        </div>
      </div>

      <div className="stack">
        <section
          className="card"
          style={{ background: 'linear-gradient(120deg, rgba(37,99,235,.22), rgba(255,255,255,.02) 65%)', borderColor: 'rgba(147,197,253,.35)' }}
        >
          <h2 style={{ fontSize: 22 }}>How many projects can you finish by {deadline}?</h2>
          <p style={{ marginTop: 8, maxWidth: '62ch' }}>
            Every project you complete earns its own verified certificate and one more strong line on your resume. Finish yours,
            unlock the next one, and climb the board before the cohort ends.
          </p>
          {me.role === 'student' && (
            <div style={{ marginTop: 14, display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
              <Link className="btn btn-primary btn-sm" href={ctaHref}>
                {ctaHref === '/next-project' ? 'Start my next project' : 'Continue my project'}
              </Link>
              <span className="muted small">
                {mine
                  ? `You’re #${myIndex + 1} of ${board.length} · ${mine.completed} completed`
                  : 'Get your first week approved to join the board.'}
              </span>
            </div>
          )}
        </section>

        <section className="tiles">
          <div className="tile"><span className="tile-n ok">{total}</span><span className="tile-l">Projects completed</span></div>
          <div className="tile"><span className="tile-n">{board.filter((e) => e.completed > 0).length}</span><span className="tile-l">Students with a certificate</span></div>
          <div className="tile"><span className="tile-n">{board.filter((e) => e.completed > 1).length}</span><span className="tile-l">Students on 2+ projects</span></div>
        </section>

        <section className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="table-wrap" style={{ border: 0 }}>
            <table>
              <thead>
                <tr>
                  <th style={{ width: 64 }}>Rank</th>
                  <th>Student</th>
                  <th>Projects taken</th>
                  <th>Completed</th>
                  <th>Working on now</th>
                </tr>
              </thead>
              <tbody>
                {top.length === 0 && (
                  <tr><td colSpan={5} className="muted">No approved projects yet. Be the first on the board!</td></tr>
                )}
                {top.map((e, i) => {
                  const isMe = e.id === me.id;
                  return (
                    <tr key={e.id} style={isMe ? { background: 'rgba(37,99,235,.16)' } : undefined}>
                      <td style={{ fontWeight: 700, fontSize: 18 }}>{MEDAL[i] ?? `#${i + 1}`}</td>
                      <td>
                        <strong>{e.name}</strong>
                        {isMe && <span className="badge blue" style={{ marginLeft: 8, fontSize: 11 }}>You</span>}
                        <br />
                        <span className="muted small">{e.track}</span>
                      </td>
                      <td>
                        <strong style={{ fontSize: 20 }}>{e.completed + (e.currentTitle ? 1 : 0)}</strong>
                        <span className="muted small"> {e.completed + (e.currentTitle ? 1 : 0) === 1 ? 'project' : 'projects'}</span>
                      </td>
                      <td>
                        <strong style={{ fontSize: 20, color: e.completed ? 'var(--ok)' : undefined }}>{e.completed}</strong>
                        <span className="muted small"> done</span>
                      </td>
                      <td>
                        {e.currentTitle ? (
                          <>
                            {e.currentTitle}
                            <br />
                            <span className="muted small">Week {Math.min(e.currentWeeks + 1, 4)} of 4 · {e.currentWeeks} approved</span>
                          </>
                        ) : (
                          <span className="muted small">{e.completed > 0 ? 'Ready for the next project' : '—'}</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {mine && myIndex >= top.length && (
          <p className="muted small">You’re #{myIndex + 1}. Keep going to break into the top {top.length}!</p>
        )}
        <p className="muted small">Students appear once a week of their project is approved. Ties go to students already building their next project, then to progress on it.</p>
      </div>
    </Shell>
  );
}
