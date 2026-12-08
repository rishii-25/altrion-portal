import Link from 'next/link';
import type { Profile } from '@/lib/session';
import { Logo } from './Logo';
import StreakChip from './StreakChip';
import { istDay, istWeekday } from '@/lib/streak';
import { earnedBadges, nextStreakBadge } from '@/lib/badges';
import BadgeCelebration from './BadgeCelebration';

const LINKS: Record<Profile['role'], { href: string; label: string }[]> = {
  student: [
    { href: '/dashboard', label: 'Dashboard' },
    { href: '/project', label: 'My project' },
    { href: '/certificate', label: 'Certificate' },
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
    { href: '/guide', label: 'Guide' },
  ],
};

export default async function Shell({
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
  const student = profile.role === 'student';
  const earned = student ? await earnedBadges(profile).catch(() => [] as string[]) : [];
  const seen = profile.badges_seen;
  const fresh = student && Array.isArray(seen) ? earned.filter((id) => !seen.includes(id)) : [];
  const first = (profile.full_name || '').split(' ')[0];
  return (
    <div className={split ? 'app app-split' : 'app'}>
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
            {profile.role === 'student' && profile.streak_day === istDay() && (
              <StreakChip
                streak={profile.streak_count ?? 0}
                best={profile.streak_best ?? 0}
                today={istWeekday()}
                earned={earned}
                next={nextStreakBadge(profile.streak_count ?? 0, profile.streak_best ?? 0)}
              />
            )}
            <span>{profile.full_name || profile.email}</span>
            <form action="/auth/signout" method="post">
              <button type="submit">Sign out</button>
            </form>
          </div>
        </div>
      </header>
      <main className={split ? 'page-split' : 'page'}>{children}</main>
      {fresh.length > 0 && <BadgeCelebration fresh={fresh} name={first} />}
    </div>
  );
}
