import { NextResponse } from 'next/server';
import { getProject } from '@/content/projects';
import { allFeedback } from '@/lib/feedback';
import { usefulLabel } from '@/content/feedback-options';
import { getProfile } from '@/lib/session';

export const dynamic = 'force-dynamic';

const cell = (v: unknown) => {
  const s = String(v ?? '');
  return `"${(/^[=+\-@]/.test(s) ? "'" + s : s).replace(/"/g, '""')}"`;
};

export async function GET() {
  const me = await getProfile();
  if (!me || (me.role !== 'admin' && me.role !== 'mentor')) return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  const rows = await allFeedback();
  const head = ['Date', 'Name', 'College', 'Project', 'Track', 'Overall rating', 'AI tutor rating', 'What they built and learned', 'What to improve (private)', 'AI review feedback rating', 'How Altrion helped', 'Most useful part', 'Public OK', 'Hidden'];
  const lines = [head.map(cell).join(',')];
  for (const r of rows) {
    lines.push(
      [r.created_at.slice(0, 10), r.display_name, r.college, getProject(r.project_id)?.title ?? r.project_id, r.track, r.rating, r.tutor_rating, r.review, r.improve, r.review_rating ?? '', r.helped_text ?? '', usefulLabel(r.most_useful), r.public_ok ? 'yes' : 'no', r.hidden ? 'yes' : 'no']
        .map(cell)
        .join(',')
    );
  }
  return new NextResponse('﻿' + lines.join('\r\n'), {
    headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="altrion-feedback-${new Date().toISOString().slice(0, 10)}.csv"` },
  });
}
