import { NextResponse } from 'next/server';
import { runReviewBacklog } from '@/lib/review';
import { getProfile } from '@/lib/session';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

/** Reviews page runs this by itself when it opens with submissions waiting for the AI (same as "Run AI reviews now"). */
export async function POST() {
  const me = await getProfile();
  if (!me || (me.role !== 'mentor' && me.role !== 'admin')) return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  const done = await runReviewBacklog(8000, 3).catch(() => 0);
  return NextResponse.json({ done });
}
