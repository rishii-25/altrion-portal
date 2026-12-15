import { NextResponse, type NextRequest } from 'next/server';
import { getProject } from '@/content/projects';
import { loadCohort, STANDING_LABEL } from '@/lib/cohort';
import { escapeHtml as esc, notifyNextOffer, notifyReminder, sendDigest } from '@/lib/mail';
import { runReviewBacklog } from '@/lib/review';
import { cohortStart, cohortWeek, daysUntilDue, dueDate, finalDeadline, fmtDate, startFor } from '@/lib/schedule';
import { NEXT_PRICE } from '@/lib/next-project';
import { createSupabaseAdmin } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';
export const revalidate = 0;
export const maxDuration = 60;

const INACTIVE_DAYS = 3;
/** Daily "pick up your work" email: after this many days without opening the portal, at most once a day. */
const IDLE_EMAIL_DAYS = () => Number(process.env.IDLE_EMAIL_DAYS || 2);
/** Stops after this many of those emails per project, so a student who has dropped out isn't emailed forever. */
const IDLE_EMAIL_MAX = () => Number(process.env.IDLE_EMAIL_MAX || 7);

/** India-time date, YYYY-MM-DD. */
const istDay = () => new Date(Date.now() + 5.5 * 3600000).toISOString().slice(0, 10);

/** A different tip each day, so the daily email doesn't read the same twice. */
const IDLE_TIPS = [
  'Open your Project page and do just Step 1. Twenty minutes is enough to get moving again.',
  'Ask the tutor: “I’ve been away a few days. What is one small thing I can finish today?”',
  'Stuck somewhere? Paste your error or your code into the tutor and it will show you what’s wrong.',
  'Short on time this week? Ask the tutor “Make me a 3-day plan for this week” and follow it.',
  'Every finished project gets its own verified certificate. One small task today keeps you on track.',
  'Check the Leaderboard to see how others are doing, then pick up where you left off.',
  'Upload whatever you have to GitHub, even if it’s unfinished. Progress you can see keeps you going.',
];

/**
 * Daily job (Vercel Cron, 09:00 India time; see vercel.json):
 * 1. Inactive students get a dashboard nudge and a flag.
 * 2. Deadline reminders by email, only to students who need them (each sent once).
 *    Then a daily "pick up your work" email to students who haven't opened the portal for 2+ days (also before the start).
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
      todo.push({ ...base, week: c, kind: `behind${sfx}`, subject: `Altrion: Week ${c + 1} is overdue, let’s catch up`, title: `Catch up on Week ${c + 1}`, lines: [`Week ${c + 1}, <b>${esc(title)}</b>, was due on ${fmtDate(dueDate(c, start))}. Weeks not submitted by their deadline are locked. If you need more time, email altrionhq@gmail.com to request an extension.`, 'Start with Step 1 on your Project page, and ask the tutor “Make me a plan for this week” if you’re short on time.'], nudge: `Week ${c + 1} was due ${fmtDate(dueDate(c, start))}. Catch up with a small task today.` });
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

  // ---- 2b. Daily "pick up your work" email for students who haven't opened the portal for IDLE_EMAIL_DAYS+ days.
  // At most one email per student per day (deadline reminders count), and at most IDLE_EMAIL_MAX per project.
  const today = istDay();
  const { data: sentToday } = await admin.from('reminders').select('user_id').gte('created_at', `${today}T00:00:00+05:30`);
  const mailedToday = new Set((sentToday ?? []).map((r) => r.user_id));
  const idleCount = new Map<string, number>();
  for (const r of sentRows ?? []) {
    const k = String(r.kind);
    if (k.startsWith('idle')) {
      const key = `${r.user_id}:${k.split(':')[0]}`;
      idleCount.set(key, (idleCount.get(key) ?? 0) + 1);
    }
  }
  const idle = students
    .filter((s) => {
      if (!s.projectTitle || s.approved >= 4 || s.states.includes('submitted')) return false;
      if (s.lastActiveDays === null || s.lastActiveDays < IDLE_EMAIL_DAYS()) return false;
      // Runs before the official start too: anyone who picked a project and went quiet gets nudged.
      return !mailedToday.has(s.profile.id);
    })
    // Students who only just went quiet are the easiest to bring back, so they go first.
    .sort((a, b) => (a.lastActiveDays ?? 0) - (b.lastActiveDays ?? 0));

  let idleMailed = 0;
  for (const s of idle) {
    if (Date.now() - t0 > 45000) break;
    const round = s.profile.round ?? 1;
    const kindBase = `idle-r${round}-${s.profile.project_id}`;
    const n = idleCount.get(`${s.profile.id}:${kindBase}`) ?? 0;
    if (n >= IDLE_EMAIL_MAX()) continue;
    const { error } = await admin.from('reminders').insert({ user_id: s.profile.id, week: s.current, kind: `${kindBase}:${today}` });
    if (error) continue; // already emailed today
    const name = (s.profile.full_name || '').split(' ').find((w) => w.replace(/\./g, '').length > 1) || 'there';
    const title = getProject(s.profile.project_id)!.milestones[s.current].title;
    const days = s.lastActiveDays ?? IDLE_EMAIL_DAYS();
    const fixing = s.states[s.current] === 'changes_requested';
    await notifyReminder({
      to: s.profile.email,
      studentName: name,
      subject: `Altrion: pick up Week ${s.current + 1}, one small step today`,
      title: `Let’s pick up Week ${s.current + 1}`,
      lines: [
        `It’s been ${days} days since you last opened the portal. You’re on Week ${s.current + 1}: <b>${esc(title)}</b>${fixing ? ', with feedback waiting for you to fix' : ''}.`,
        IDLE_TIPS[(new Date().getUTCDate() + n) % IDLE_TIPS.length],
        `<b>Week ${s.current + 1} is due ${fmtDate(dueDate(s.current, startFor(s.profile)))}, 11:59 pm.</b> Weeks not submitted by their deadline are locked, and you won’t be able to move on to the next week. Extensions are given only on request: email altrionhq@gmail.com before the deadline if you need more time.`,
      ],
    });
    idleMailed++;
  }

  // ---- 2c. One "what's next?" email to students who finished their project and haven't started another.
  // Sent once per finished project, a day after the final week was approved, and only while there's still time before the deadline.
  const { data: unlockRows } = await admin.from('project_unlocks').select('user_id').eq('status', 'pending');
  const paying = new Set((unlockRows ?? []).map((u) => u.user_id));
  let offered = 0;
  for (const s of students) {
    if (Date.now() - t0 > 50000) break;
    if (!s.projectTitle || s.approved < 4 || paying.has(s.profile.id)) continue;
    const last = rows.find((r) => r.user_id === s.profile.id && r.project_id === s.profile.project_id && r.milestone_index === 3);
    const doneAt = last?.reviewed_at ? new Date(last.reviewed_at).getTime() : 0;
    if (!doneAt) continue; // give them a day to enjoy the certificate first
    const deadline = finalDeadline(startFor(s.profile));
    if (Date.now() > deadline.getTime()) continue;
    const { error } = await admin.from('reminders').insert({ user_id: s.profile.id, week: 3, kind: `next-offer:${s.profile.project_id}` });
    if (error) continue; // already sent for this project
    await notifyNextOffer({
      to: s.profile.email,
      studentName: (s.profile.full_name || '').split(' ').find((w) => w.replace(/\./g, '').length > 1) || 'there',
      projectTitle: s.projectTitle,
      deadline: fmtDate(deadline),
      price: NEXT_PRICE(),
    });
    offered++;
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
          ['“Pick up your work” emails today', idleMailed],
          ['“What’s next?” emails today', offered],
        ]
          .map(([k, v]) => `<tr><td style="padding:3px 16px 3px 0;color:#4A5068">${k}</td><td style="padding:3px 0;font-weight:700">${v}</td></tr>`)
          .join('')}
      </table>
      ${queue.length ? `<p style="margin:0 0 6px"><b>Waiting for you</b></p><ul style="margin:0 0 8px;padding-left:18px">${qList}</ul>${queue.length > 15 ? `<p style="margin:0">…and ${queue.length - 15} more.</p>` : ''}` : '<p style="margin:0">Nothing is waiting for a human review.</p>'}`;
    await sendDigest(`Altrion daily summary: ${queue.length} to review, ${count('behind')} behind`, html);
  }

  return NextResponse.json({ students: students.length, flagged, reminded, idleMailed, offered, reviewed, ms: Date.now() - t0 });
}
