import { NextResponse, type NextRequest } from 'next/server';
import { getProject } from '@/content/projects';
import { loadCohort, STANDING_LABEL } from '@/lib/cohort';
import { escapeHtml as esc, notifyReminder, sendDigest } from '@/lib/mail';
import { runReviewBacklog } from '@/lib/review';
import { cohortStart, cohortWeek, daysUntilDue, dueDate, fmtDate, startFor } from '@/lib/schedule';
import { createSupabaseAdmin } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const INACTIVE_DAYS = 3;

/**
 * Daily job (Vercel Cron, 09:00 India time; see vercel.json):
 * 1. Inactive students get a dashboard nudge and a flag.
 * 2. Deadline reminders by email, only to students who need them (each sent once).
 * 3. AI reviews any submissions that were not reviewed yet.
 * 4. One summary email to the reviewers (NOTIFY_EMAILS).
 */
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  const t0 = Date.now();
  const admin = createSupabaseAdmin();
  const { students, rows, week } = await loadCohort();
  const cohortWeekNow = week;

  // ---- 1. Inactive flags + nudges
  const { data: openFlags } = await admin.from('flags').select('user_id').eq('kind', 'inactive').eq('resolved', false);
  const flaggedAlready = new Set((openFlags ?? []).map((f) => f.user_id));
  let flagged = 0;
  for (const s of students) {
    if (!s.projectTitle || s.approved >= 4 || s.states.includes('submitted')) continue;
    if (s.lastActiveDays === null || s.lastActiveDays < INACTIVE_DAYS || flaggedAlready.has(s.profile.id)) continue;
    const title = getProject(s.profile.project_id)!.milestones[s.current].title;
    await admin.from('flags').insert({ user_id: s.profile.id, kind: 'inactive', milestone_index: s.current, detail: `No activity for ${s.lastActiveDays} days, on Week ${s.current + 1}: ${title}.` });
    await admin.from('nudges').insert({ user_id: s.profile.id, message: `It's been ${s.lastActiveDays} days. Pick up "${title}" with one small task today. Stuck? Ask the tutor where to start.` });
    flagged++;
  }

  // ---- 2. Reminders
  const { data: sentRows } = await admin.from('reminders').select('user_id, week, kind');
  const sent = new Set((sentRows ?? []).map((r) => `${r.user_id}:${r.week}:${r.kind}`));
  type R = { userId: string; to: string; name: string; week: number; kind: string; subject: string; title: string; lines: string[]; nudge: string };
  const todo: R[] = [];
  const daysToStart = Math.round((cohortStart().getTime() - Date.now()) / 86400000);

  for (const s of students) {
    const name = (s.profile.full_name || '').split(' ')[0] || 'there';
    const round = s.profile.round ?? 1;
    // A next project runs on its own calendar, and its reminders are tracked separately (kind suffix -r2, -r3…).
    const start = startFor(s.profile);
    const week = round > 1 ? cohortWeek(Date.now(), start) : cohortWeekNow;
    const sfx = round > 1 ? `-r${round}` : '';
    const base = { userId: s.profile.id, to: s.profile.email, name };
    if (!s.projectTitle) {
      if (round > 1 || week >= 0 || daysToStart <= 2) {
        todo.push({ ...base, week: 0, kind: `pick${sfx}`, subject: 'Altrion: pick your project to get started', title: 'Pick your project', lines: ['You haven’t chosen your project yet. Sign in, open your track and pick the one that matches your level (Beginner, Intermediate or Advanced).', 'Each week starts with “Learn the basics first”, so you can begin from scratch.'], nudge: 'Pick your project to get started.' });
      }
      continue;
    }
    if (week < 0 || week > 3 || s.approved >= 4) continue;
    const c = s.current;
    const st = s.states[c];
    if (st === 'submitted') continue; // waiting for review, nothing to chase
    const project = getProject(s.profile.project_id)!;
    const title = project.milestones[c].title;
    if (c < week) {
      todo.push({ ...base, week: c, kind: `behind${sfx}`, subject: `Altrion: Week ${c + 1} is overdue, let’s catch up`, title: `Catch up on Week ${c + 1}`, lines: [`Week ${c + 1}, <b>${esc(title)}</b>, was due on ${fmtDate(dueDate(c, start))}. You can still finish it: the cohort is self-paced, the deadlines just keep you moving.`, 'Start with Step 1 on your Project page, and ask the tutor “Make me a plan for this week” if you’re short on time.'], nudge: `Week ${c + 1} was due ${fmtDate(dueDate(c, start))}. Catch up with a small task today.` });
    } else if (c === week) {
      const d = daysUntilDue(week, Date.now(), start);
      if (d === 2 || d === 0) {
        const when = d === 0 ? 'today' : `in 2 days (${fmtDate(dueDate(week, start))})`;
        todo.push({ ...base, week, kind: (d === 0 ? 'due0' : 'due2') + sfx, subject: `Altrion: Week ${week + 1} is due ${d === 0 ? 'today' : 'in 2 days'}`, title: `Week ${week + 1} due ${when}`, lines: [`<b>${esc(title)}</b> is due ${when}.`, st === 'changes_requested' ? 'You have feedback to fix first; it’s on your Project page.' : 'Finish the tasks, upload your work to GitHub and submit the folder link (Step 5 on your Project page).'], nudge: `Week ${week + 1} is due ${when}.` });
      }
    }
  }

  let reminded = 0;
  for (const r of todo) {
    const key = `${r.userId}:${r.week}:${r.kind}`;
    if (sent.has(key)) continue;
    if (Date.now() - t0 > 35000) break; // leave time for reviews and the digest
    const { error } = await admin.from('reminders').insert({ user_id: r.userId, week: r.week, kind: r.kind });
    if (error) continue; // already sent (unique constraint)
    await admin.from('nudges').insert({ user_id: r.userId, message: r.nudge });
    await notifyReminder({ to: r.to, studentName: r.name, subject: r.subject, title: r.title, lines: r.lines });
    reminded++;
  }

  // ---- 3. Catch up on AI reviews that didn't run or need a retry
  // Only start one if there's time to finish it (a review can take ~50s); pages and student visits clear the rest.
  const reviewed = await runReviewBacklog(Math.max(0, 8000 - (Date.now() - t0)), 1);

  // ---- 4. Daily digest to reviewers
  if ((process.env.DIGEST || 'on').toLowerCase() !== 'off') {
    const { data: fresh } = await admin.from('progress').select('*');
    const all = fresh ?? [];
    const day = Date.now() - 86400000;
    const recent = all.filter((r) => new Date(r.submitted_at).getTime() > day);
    const aiApproved = all.filter((r) => r.reviewed_by_ai && r.status === 'approved' && r.reviewed_at && new Date(r.reviewed_at).getTime() > day).length;
    const aiChanges = all.filter((r) => r.reviewed_by_ai && r.status === 'changes_requested' && r.reviewed_at && new Date(r.reviewed_at).getTime() > day).length;
    const queue = all.filter((r) => r.status === 'submitted');
    const byId = new Map(students.map((s) => [s.profile.id, s]));
    const count = (k: keyof typeof STANDING_LABEL) => students.filter((s) => s.standing === k).length;
    const qList = queue
      .slice(0, 15)
      .map((r) => {
        const s = byId.get(r.user_id);
        const p = getProject(r.project_id);
        return `<li>${esc(s?.profile.full_name || s?.profile.email || '')}: ${esc(p?.title || '')}, Week ${r.milestone_index + 1}${r.ai_score != null ? ` (AI ${r.ai_score}/100${r.ai_verdict ? `, ${esc(r.ai_verdict)}` : ''})` : ''}${r.human_requested ? ' · student asked for a mentor' : ''}</li>`;
      })
      .join('');
    const html = `
      <p style="margin:0 0 10px">${week < 0 ? `Cohort starts ${fmtDate(cohortStart())}.` : week > 3 ? 'Cohort finished.' : `Week ${week + 1} of 4, due ${fmtDate(dueDate(week))}.`}</p>
      <table style="border-collapse:collapse;font-size:14px;margin:0 0 12px">
        ${[
          ['Students', students.length],
          ['Picked a project', students.filter((s) => s.projectTitle).length],
          ['On track', count('on_track')],
          ['Behind schedule', count('behind')],
          ['Inactive 3+ days', count('inactive')],
          ['Completed', count('completed')],
          ['Submissions in the last 24 h', recent.length],
          ['Approved by AI (24 h)', aiApproved],
          ['Sent back with AI feedback (24 h)', aiChanges],
          ['Waiting for a human now', queue.length],
          ['Reminders sent today', reminded],
        ]
          .map(([k, v]) => `<tr><td style="padding:3px 16px 3px 0;color:#4A5068">${k}</td><td style="padding:3px 0;font-weight:700">${v}</td></tr>`)
          .join('')}
      </table>
      ${queue.length ? `<p style="margin:0 0 6px"><b>Waiting for you</b></p><ul style="margin:0 0 8px;padding-left:18px">${qList}</ul>${queue.length > 15 ? `<p style="margin:0">…and ${queue.length - 15} more.</p>` : ''}` : '<p style="margin:0">Nothing is waiting for a human review.</p>'}`;
    await sendDigest(`Altrion daily summary: ${queue.length} to review, ${count('behind')} behind`, html);
  }

  return NextResponse.json({ students: students.length, flagged, reminded, reviewed, ms: Date.now() - t0 });
}
