import Link from 'next/link';
import type { Profile } from '@/lib/session';
import { Logo } from './Logo';

const LINKS: Record<Profile['role'], { href: string; label: string }[]> = {
  student: [
    { href: '/dashboard', label: 'Dashboard' },
    { href: '/project', label: 'My project' },
  ],
  mentor: [{ href: '/mentor', label: 'Students' }],
  admin: [
    { href: '/admin', label: 'Admin' },
    { href: '/mentor', label: 'Students' },
  ],
};

export default function Shell({ profile, active, children }: { profile: Profile; active: string; children: React.ReactNode }) {
  return (
    <>
      <header className="topbar">
        <div className="topbar-in">
          <Link href="/" aria-label="Altrion portal home" style={{ textDecoration: 'none' }}>
            <Logo />
          </Link>
          <nav aria-label="Portal">
            {LINKS[profile.role].map((l) => (
              <Link key={l.href} href={l.href} className={active === l.href ? 'on' : ''} aria-current={active === l.href ? 'page' : undefined}>
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="who">
            <span>{profile.full_name || profile.email}</span>
            <form action="/auth/signout" method="post">
              <button type="submit">Sign out</button>
            </form>
          </div>
        </div>
      </header>
      <main className="page">{children}</main>
    </>
  );
}
