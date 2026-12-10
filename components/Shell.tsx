import Link from 'next/link';
import type { Profile } from '@/lib/session';
import { Logo } from './Logo';
import IntroSplash from './IntroSplash';

const LINKS: Record<Profile['role'], { href: string; label: string }[]> = {
  student: [
    { href: '/dashboard', label: 'Dashboard' },
    { href: '/project', label: 'My project' },
    { href: '/certificate', label: 'Certificate' },
    { href: '/leaderboard', label: 'Leaderboard' },
    { href: '/interview', label: 'Interview prep' },
    { href: '/guide', label: 'Guide' },
    { href: '/help', label: 'FAQ' },
    { href: '/settings', label: 'Settings' },
  ],
  mentor: [
    { href: '/progress', label: 'Progress' },
    { href: '/mentor', label: 'Reviews' },
    { href: '/feedback', label: 'Feedback' },
    { href: '/guide', label: 'Guide' },
  ],
  admin: [
    { href: '/progress', label: 'Progress' },
    { href: '/mentor', label: 'Reviews' },
    { href: '/feedback', label: 'Feedback' },
    { href: '/admin', label: 'Admin' },
    { href: '/admin/next-projects', label: 'Next projects' },
    { href: '/leaderboard', label: 'Leaderboard' },
    { href: '/guide', label: 'Guide' },
  ],
};

export default function Shell({
  profile,
  active,
  split = false,
  children,
}: {
  profile: Profile;
  active: string;
  split?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className={split ? 'app app-split' : 'app'}>
      <IntroSplash name={(profile.full_name || '').split(' ')[0]} />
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
      <main className={split ? 'page-split' : 'page'}>{children}</main>
    </div>
  );
}
