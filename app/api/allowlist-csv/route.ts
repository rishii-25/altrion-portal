import { NextResponse } from 'next/server';
import { getProject, TRACKS, type TrackId } from '@/content/projects';
import { getProfile, type Profile } from '@/lib/session';
import { createSupabaseAdmin } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

const cell = (v: unknown) => {
  const s = String(v ?? '');
  return `"${(/^[=+\-@]/.test(s) ? "'" + s : s).replace(/"/g, '""')}"`;
};

type Entry = { email: string; full_name: string | null; role: string; track: string | null; created_at: string };

/** Approved people as a CSV (admins only). Honours the same ?q= and ?who= filters as the Admin page.
 *  First three columns are Name, Email, Track, so the file can be re-uploaded in "Approve many". */
export async function GET(req: Request) {
  const me = await getProfile();
  if (!me || me.role !== 'admin') return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  const url = new URL(req.url);
  const q = (url.searchParams.get('q') ?? '').trim().toLowerCase();
  const who = url.searchParams.get('who') ?? '';

  const admin = createSupabaseAdmin();
  const [listRes, profilesRes] = await Promise.all([
    admin.from('allowlist').select('*').order('full_name', { ascending: true }),
    admin.from('profiles').select('*'),
  ]);
  const list = (listRes.data ?? []) as Entry[];
  const profiles = new Map(((profilesRes.data ?? []) as Profile[]).map((p) => [p.email, p]));
  const shown = list.filter((e) => {
    if (q && !`${e.full_name ?? ''} ${e.email} ${e.track ?? ''}`.toLowerCase().includes(q)) return false;
    if (who === 'in' && !profiles.has(e.email)) return false;
    if (who === 'out' && profiles.has(e.email)) return false;
    if (who === 'students' && e.role !== 'student') return false;
    if (who === 'staff' && e.role === 'student') return false;
    return true;
  });

  const head = ['Name', 'Email', 'Track', 'Role', 'Signed in', 'Project', 'Approved on'];
  const lines = [head.map(cell).join(',')];
  for (const e of shown) {
    const p = profiles.get(e.email);
    lines.push(
      [e.full_name ?? '', e.email, e.track ? TRACKS[e.track as TrackId]?.name ?? e.track : '', e.role, p ? 'Yes' : 'No', getProject(p?.project_id)?.title ?? '', (e.created_at ?? '').slice(0, 10)]
        .map(cell)
        .join(',')
    );
  }
  const tag = who || q ? '-filtered' : '';
  return new NextResponse('﻿' + lines.join('\r\n'), {
    headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="altrion-approved${tag}-${new Date().toISOString().slice(0, 10)}.csv"` },
  });
}
