export function Mark({ size = 30, dark = true }: { size?: number; dark?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <polygon points="6,92 40,8 50,8 50,38 28,92" fill={dark ? '#93C5FD' : '#3B82F6'} />
      <polygon points="50,8 60,8 94,92 72,92 50,38" fill={dark ? '#2563EB' : '#1E3A8A'} />
      <polygon points="50,60 58,70 50,80 42,70" fill={dark ? '#FFFFFF' : '#0B1020'} />
    </svg>
  );
}

export function Logo({ dark = true }: { dark?: boolean }) {
  return (
    <span className="logo">
      <Mark dark={dark} />
      <span className="wordmark" style={{ color: dark ? '#fff' : '#0B1020' }}>ΛLTRION</span>
    </span>
  );
}

/** The four tracks routing into the Altrion mark, as on the public website. */
export function Pinout() {
  return (
    <svg className="pinout" viewBox="0 0 600 500" role="img" aria-label="ML, VLSI, Robotics and Embedded tracks routing into the Altrion mark">
      <g fill="none" strokeWidth="3" strokeLinejoin="round">
        <path d="M8 372 H 300 V 336" stroke="#34406B" />
        <path d="M8 408 H 344 V 336" stroke="#34406B" />
        <path d="M8 444 H 516 V 336" stroke="#34406B" />
        <path d="M8 480 H 556 V 336" stroke="#2563EB" />
      </g>
      <g transform="translate(270,40) scale(3.2)">
        <polygon points="6,92 40,8 50,8 50,38 28,92" fill="#93C5FD" />
        <polygon points="50,8 60,8 94,92 72,92 50,38" fill="#2563EB" />
        <polygon points="50,60 58,70 50,80 42,70" fill="#fff" />
      </g>
      <text x="24" y="362">ML</text>
      <text x="24" y="398">VLSI</text>
      <text x="24" y="434">Robotics</text>
      <text x="24" y="470">Embedded</text>
    </svg>
  );
}
