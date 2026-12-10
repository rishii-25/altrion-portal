// Builds one progress summary per student, used by the Progress dashboard, CSV export and daily digest.
import { getProject, TRACKS, type TrackId } from '@/content/projects';
import { summarize, type MilestoneState, type ProgressRow } from './progress';
import { cohortWeek, startFor } from './schedule';
import type { Profile } from './session';
import { createSupabaseAdmin } from './supabase/server';

export type Standing = 'not_started' | 'next_pending' | 'completed' | 'waiting' | 'changes' | 'behind' | 'inactive' | 'on_track';

export const STANDING_LABEL: Record<Standing, string> = {
  not_started: 'Not started',
  next_pending: 'Picking next project',
  completed: 'Completed',
  waiting: 'Waiting for review',
  changes: 'Fixing feedback',
  behind: 'Behind schedule',
  inactive: 'Inactive 3+ days',
  on_track: 'On track',
};
export const STANDING_BADGE: Record<Standing, string> = {
  not_started: '',
  next_pending: 'blue',
  completed: 'ok',
  waiting: 'blue',
  changes: 'warn',
  behind: 'bad',
  inactive: 'bad',
  on_track: 'ok',
};

export type StudentRow = {
  profile: Profile;
  trackName: string;
  projectTitle: string | null;
  states: MilestoneState[];
  aiFlags: boolean[];
  approved: number;
  current: number;
  standing: Standing;
  tutorMessages: number;
  lastActiveDays: number | null;
  latest: ProgressRow | null;
  /** Which project this is for the student: 1 for the first, 2+ after a paid next project. */
  round: number;
  /** Earlier projects the student finished (all 4 weeks approved), with their average AI score. */
  done: { id: string; title: string; score: number | null }[];
};

export async function loadCohort(): Promise<{ students: StudentRow[]; rows: ProgressRow[]; week: number }> {
  const admin = createSupabaseAdmin();
  const [p, r, u] = await Promise.all([
    admin.from('profiles').select('*').eq('role', 'student').order('full_name'),
    admin.from('progress').select('*'),
    admin.from('usage_daily').select('user_id, count'),
  ]);
  const profiles = (p.data ?? []) as Profile[];
  const rows = (r.data ?? []) as ProgressRow[];
  const usage = new Map<string, number>();
  for (const x of u.data ?? []) usage.set(x.user_id, (usage.get(x.user_id) ?? 0) + (x.count ?? 0));
  const week = cohortWeek();

  const students = profiles.map((profile): StudentRow => {
    const project = getProject(profile.project_id);
    const mine = rows.filter((x) => x.user_id === profile.id && x.project_id === profile.project_id);
    const sum = summarize(mine);
    const aiFlags = [0, 1, 2, 3].map((i) => !!mine.find((x) => x.milestone_index === i)?.reviewed_by_ai);
    const lastActiveDays = profile.last_active_at ? Math.floor((Date.now() - new Date(profile.last_active_at).getTime()) / 86400000) : null;
    const latest = [...mine].sort((a, b) => b.submitted_at.localeCompare(a.submitted_at))[0] ?? null;

    const done = finishedProjects(rows.filter((x) => x.user_id === profile.id && x.project_id !== profile.project_id));
    const round = Math.max(profile.round ?? 1, done.length + 1);

    let standing: Standing;
    if (!project) standing = done.length ? 'next_pending' : 'not_started';
    else if (sum.approved >= 4) standing = 'completed';
    else if (sum.states.includes('submitted')) standing = 'waiting';
    else if (sum.states.includes('changes_requested')) standing = 'changes';
    else if (sum.approved < Math.min(cohortWeek(Date.now(), startFor(profile)), 4)) standing = 'behind'; // a next project uses its own calendar
    else if (lastActiveDays === null || lastActiveDays >= 3) standing = 'inactive';
    else standing = 'on_track';

    return {
      profile,
      trackName: profile.track ? TRACKS[profile.track as TrackId]?.name ?? profile.track : '—',
      projectTitle: project?.title ?? null,
      states: project ? sum.states : ['locked', 'locked', 'locked', 'locked'],
      aiFlags,
      approved: sum.approved,
      current: sum.current,
      standing,
      tutorMessages: usage.get(profile.id) ?? 0,
      lastActiveDays,
      latest,
      round,
      done,
    };
  });
  return { students, rows, week };
}

/** Projects with all four weeks approved, oldest first, with the average AI score of those weeks. */
function finishedProjects(rows: ProgressRow[]): StudentRow['done'] {
  const byProject = new Map<string, ProgressRow[]>();
  for (const r of rows) byProject.set(r.project_id, [...(byProject.get(r.project_id) ?? []), r]);
  const out: (StudentRow['done'][number] & { at: string })[] = [];
  for (const [id, list] of byProject) {
    const approved = list.filter((r) => r.status === 'approved');
    if (new Set(approved.map((r) => r.milestone_index)).size < 4) continue;
    const scores = approved.map((r) => r.ai_score).filter((n): n is number => typeof n === 'number');
    out.push({
      id,
      title: getProject(id)?.title ?? id,
      score: scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null,
      at: approved.map((r) => r.submitted_at).sort().pop() ?? '',
    });
  }
  return out.sort((a, b) => a.at.localeCompare(b.at)).map(({ at: _at, ...d }) => d);
}
