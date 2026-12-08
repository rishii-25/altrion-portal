import BadgeShelf from './BadgeShelf';
import { earnedBadges } from '@/lib/badges';
import type { Profile } from '@/lib/session';

/** "Your badges" card for the certificate page: everything earned in the cohort. */
export default async function BadgesCard({ profile, className = '' }: { profile: Profile; className?: string }) {
  const earned = await earnedBadges(profile).catch(() => [] as string[]);
  return (
    <section className={`card badges-card ${className}`.trim()} aria-labelledby="badges-title">
      <div className="badges-head">
        <h2 id="badges-title" style={{ fontSize: 20 }}>Your badges</h2>
        <span className="muted small">{earned.length} of 8 earned</span>
      </div>
      <BadgeShelf earned={earned} size={78} place="cert" />
    </section>
  );
}
