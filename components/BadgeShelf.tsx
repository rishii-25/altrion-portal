import Badge from './Badge';
import { BADGES } from '@/lib/badge-defs';

/** All eight badges: earned ones in colour, the rest as locked outlines. */
export default function BadgeShelf({ earned, size = 60, place }: { earned: string[]; size?: number; place: string }) {
  const got = new Set(earned);
  return (
    <ul className="badge-shelf">
      {BADGES.map((b) => (
        <li key={b.id} className={got.has(b.id) ? 'got' : ''} title={got.has(b.id) ? b.name : `${b.name}: ${b.how}`}>
          <Badge b={b} size={size} locked={!got.has(b.id)} uid={`${place}-${b.id}`} />
          <span>{b.name}</span>
        </li>
      ))}
    </ul>
  );
}
