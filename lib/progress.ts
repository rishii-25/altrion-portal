import { createSupabaseAdmin } from './supabase/server';

export type ProgressRow = {
  id: number;
  user_id: string;
  project_id: string;
  milestone_index: number;
  status: 'submitted' | 'approved' | 'changes_requested';
  evidence_url: string;
  note: string | null;
  mentor_comment: string | null;
  submitted_at: string;
  reviewed_at: string | null;
  ai_reviewed_at?: string | null;
  reviewed_by_ai?: boolean;
  human_requested?: boolean;
  ai_verdict?: string | null;
  ai_score?: number | null;
  ai_review?: { verdict?: string; score?: number; checklist?: { task: string; status: string; evidence: string }[]; feedback?: string; fixes?: string[]; concerns?: string } | null;
};

export type MilestoneState = 'approved' | 'submitted' | 'changes_requested' | 'current' | 'locked';

export type ProgressSummary = {
  rows: ProgressRow[];
  states: MilestoneState[];
  /** Index of the milestone the student is on now (4 when everything is approved). */
  current: number;
  approved: number;
  complete: boolean;
};

export async function loadProgress(userId: string, projectId: string): Promise<ProgressSummary> {
  const admin = createSupabaseAdmin();
  const { data } = await admin
    .from('progress')
    .select('*')
    .eq('user_id', userId)
    .eq('project_id', projectId)
    .order('milestone_index');
  return summarize((data as ProgressRow[]) ?? []);
}

export function summarize(rows: ProgressRow[]): ProgressSummary {
  const byIndex = new Map(rows.map((r) => [r.milestone_index, r]));
  // The student works on the first milestone that is not yet approved.
  // The next week unlocks only after a mentor approves the current one.
  let current = 4;
  for (let i = 0; i < 4; i++) {
    const r = byIndex.get(i);
    if (!r || r.status !== 'approved') {
      current = i;
      break;
    }
  }
  const states: MilestoneState[] = [0, 1, 2, 3].map((i) => {
    const r = byIndex.get(i);
    if (r?.status === 'approved') return 'approved';
    if (r?.status === 'changes_requested') return 'changes_requested';
    if (r?.status === 'submitted') return 'submitted';
    return i === current ? 'current' : 'locked';
  });
  const approved = states.filter((s) => s === 'approved').length;
  return { rows, states, current, approved, complete: approved === 4 };
}

export const STATE_LABEL: Record<MilestoneState, string> = {
  approved: 'Approved',
  submitted: 'Waiting for review',
  changes_requested: 'Changes requested',
  current: 'In progress',
  locked: 'Locked',
};

export const STATE_BADGE: Record<MilestoneState, string> = {
  approved: 'ok',
  submitted: 'blue',
  changes_requested: 'warn',
  current: 'blue',
  locked: '',
};

/** A student can change project until they submit anything (Week 1 included). */
/** True until the student submits anything for their current project (earlier, finished projects don't count). */
export async function canSwitchProject(userId: string, projectId?: string | null): Promise<boolean> {
  let q = createSupabaseAdmin().from('progress').select('id', { count: 'exact', head: true }).eq('user_id', userId);
  if (projectId) q = q.eq('project_id', projectId);
  const { count, error } = await q;
  return !error && (count ?? 0) === 0;
}
