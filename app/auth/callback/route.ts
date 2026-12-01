import { NextResponse, type NextRequest } from 'next/server';
import { createSupabaseAdmin, createSupabaseServer } from '@/lib/supabase/server';
import { homeFor } from '@/lib/session';

/** Finishes Google or email-link sign-in, then lets in only approved emails. */
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const to = (path: string) => NextResponse.redirect(new URL(path, url.origin));

  if (!code) return to('/?error=link');
  const supabase = createSupabaseServer();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return to('/?error=link');

  const { data: { user } } = await supabase.auth.getUser();
  if (!user?.email) return to('/?error=link');

  const email = user.email.toLowerCase();
  const admin = createSupabaseAdmin();
  const isOwner = !!process.env.ADMIN_EMAIL && email === process.env.ADMIN_EMAIL.trim().toLowerCase();
  const { data: entry } = await admin.from('allowlist').select('*').eq('email', email).maybeSingle();

  if (!entry && !isOwner) {
    await supabase.auth.signOut();
    return to('/?error=not_approved');
  }

  const { data: existing } = await admin.from('profiles').select('*').eq('id', user.id).maybeSingle();
  const name = entry?.full_name || (user.user_metadata?.full_name as string | undefined) || null;
  const role = isOwner ? 'admin' : entry.role;
  const track = entry?.track ?? existing?.track ?? null;

  const { data: profile } = await admin
    .from('profiles')
    .upsert(
      {
        id: user.id,
        email,
        full_name: existing?.full_name || name,
        role,
        track,
        last_active_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    )
    .select('*')
    .single();

  return to(homeFor(profile ?? { role, project_id: null }));
}
