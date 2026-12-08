import type { BadgeDef } from '@/lib/badge-defs';

const TIERS = {
  blue: { rim: ['#60A5FA', '#1D4ED8'], core: ['#1E3A8A', '#0B1A3A'], text: '#93C5FD', glow: 'rgba(59,130,246,.75)' },
  sky: { rim: ['#A5F3FC', '#0EA5E9'], core: ['#0C4A6E', '#082F49'], text: '#A5F3FC', glow: 'rgba(14,165,233,.7)' },
  violet: { rim: ['#C4B5FD', '#6D28D9'], core: ['#3B1D7A', '#1E1040'], text: '#DDD6FE', glow: 'rgba(139,92,246,.7)' },
  gold: { rim: ['#FDE68A', '#D97706'], core: ['#1E3A8A', '#0B1A3A'], text: '#FDE68A', glow: 'rgba(245,158,11,.65)' },
  locked: { rim: ['#3A4566', '#252E4A'], core: ['#161D33', '#10162A'], text: '#6F7896', glow: 'transparent' },
} as const;

const FLAME_OUT = 'M32 2C36 16 52 24 52 46c0 15-9 28-20 28S12 61 12 46c0-10 5-16 9-20 0 8 4 12 7 12-2-14 0-26 4-36z';
const FLAME_IN = 'M32 40c3 6 10 10 10 19 0 7-4 13-10 13s-10-6-10-13c0-5 3-8 5-10 0 4 2 6 4 6-1-6 0-11 1-15z';

/** One Altrion badge: a hexagon in its tier colour with an icon and a two-line label. `uid` keeps gradient ids unique on the page. */
export default function Badge({ b, size = 64, locked = false, uid }: { b: BadgeDef; size?: number; locked?: boolean; uid: string }) {
  const t = TIERS[locked ? 'locked' : b.tier];
  const id = `bdg-${uid}`;
  const dim = '#2F3A5C';
  let icon: React.ReactNode;
  if (b.icon === 'flame') {
    icon = (
      <g transform="translate(55,26) scale(.62)">
        <path d={FLAME_OUT} fill={locked ? dim : `url(#${id}f)`} />
        <path d={FLAME_IN} fill={locked ? '#3A4566' : '#fff'} />
      </g>
    );
  } else if (b.icon === 'trophy' && !locked) {
    icon = (
      <g transform="translate(51,30)">
        <path d="M10 4h28v10c0 10-6 17-14 17S10 24 10 14z" fill={`url(#${id}f)`} />
        <path d="M10 8H3c0 8 4 12 9 13M38 8h7c0 8-4 12-9 13" fill="none" stroke={t.rim[0]} strokeWidth="3" />
        <rect x="20" y="31" width="8" height="7" fill={t.rim[0]} />
        <rect x="13" y="38" width="22" height="5" rx="2" fill={t.rim[0]} />
        <polygon points="24,10 28,15 24,20 20,15" fill="#fff" />
      </g>
    );
  } else {
    const gold = b.tier === 'gold' && !locked;
    icon = (
      <g transform="translate(47,30) scale(.56)">
        <polygon points="6,92 40,8 50,8 50,38 28,92" fill={locked ? dim : gold ? '#FDE68A' : '#93C5FD'} />
        <polygon points="50,8 60,8 94,92 72,92 50,38" fill={locked ? dim : gold ? '#F59E0B' : '#3B82F6'} />
        <polygon points="50,60 58,70 50,80 42,70" fill={locked ? '#3A4566' : '#fff'} />
      </g>
    );
  }
  return (
    <svg
      className="badge-svg"
      width={size}
      height={Math.round((size * 166) / 150)}
      viewBox="0 0 150 166"
      role="img"
      aria-label={locked ? `${b.name} (locked)` : b.name}
      style={{ filter: locked ? undefined : `drop-shadow(0 0 ${Math.round(size / 6)}px ${t.glow})` }}
    >
      <defs>
        <linearGradient id={`${id}r`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={t.rim[0]} /><stop offset="1" stopColor={t.rim[1]} /></linearGradient>
        <linearGradient id={`${id}c`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={t.core[0]} /><stop offset="1" stopColor={t.core[1]} /></linearGradient>
        <linearGradient id={`${id}f`} x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor={t.rim[1]} /><stop offset="1" stopColor={t.rim[0]} /></linearGradient>
      </defs>
      <polygon points="75,4 143,43 143,123 75,162 7,123 7,43" fill={`url(#${id}r)`} />
      <polygon points="75,16 132,49 132,117 75,150 18,117 18,49" fill={`url(#${id}c)`} />
      <polygon points="75,16 132,49 132,117 75,150 18,117 18,49" fill="none" stroke={`rgba(255,255,255,${locked ? 0.06 : 0.22})`} strokeWidth="1.5" />
      {icon}
      <text x="75" y="113" textAnchor="middle" fontFamily="Sora, sans-serif" fontWeight="800" fontSize={b.big.length > 7 ? 14.5 : 17} fill={locked ? '#6F7896' : '#fff'} letterSpacing="1.6">{b.big}</text>
      <text x="75" y="129" textAnchor="middle" fontFamily="Sora, sans-serif" fontWeight="700" fontSize="9" fill={t.text} letterSpacing="1.3">{b.small}</text>
    </svg>
  );
}
