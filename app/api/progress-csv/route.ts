import { NextResponse } from 'next/server';
import { loadCohort, STANDING_LABEL } from '@/lib/cohort';
import { STATE_LABEL } from '@/lib/progress';
import { getProfile } from '@/lib/session';

export const dynamic = 'force-dynamic';

const cell = (v: unknown) => {
  const s = String(v ?? '');
  // Quote everything; neutralise spreadsheet formulas.
  return `"${(/^[=+\-@]/.test(s) ? "'" + s : s).replace(/"/g, '""')}"`;
};

export async function GET() {
  const me = await getProfile();
  if (!me || (me.role !== 'admin' && me.role !== 'mentor')) return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  const { students } = await loadCohort();
  const head = ['Name', 'Email', 'Track', 'Project', 'Week 1', 'Week 2', 'Week 3', 'Week 4', 'Weeks approved', 'Status', 'Last AI score', 'Latest GitHub link', 'Tutor messages', 'Last active (days ago)'];
  const lines = [head.map(cell).join(',')];
  for (const s of students) {
    lines.push(
      [
        s.profile.full_name,
        s.profile.email,
        s.trackName,
        s.projectTitle ?? 'Not chosen',
        ...s.states.map((st, i) => STATE_LABEL[st] + (st === 'approved' && s.aiFlags[i] ? ' (AI)' : '')),
        s.approved,
        STANDING_LABEL[s.standing],
        s.latest?.ai_score ?? '',
        s.latest?.evidence_url ?? '',
        s.tutorMessages,
        s.lastActiveDays ?? '',
      ]
        .map(cell)
        .join(',')
    );
  }
  const date = new Date().toISOString().slice(0, 10);
  return new NextResponse('﻿' + lines.join('\r\n'), {
    headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="altrion-progress-${date}.csv"` },
  });
}
