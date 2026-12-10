import Link from 'next/link';
import { STANDING_BADGE, STANDING_LABEL, type StudentRow } from '@/lib/cohort';
import type { MilestoneState } from '@/lib/progress';

const CELL: Record<MilestoneState, { sym: string; cls: string; label: string }> = {
  approved: { sym: '✓', cls: 'c-ok', label: 'Approved' },
  submitted: { sym: '⏳', cls: 'c-wait', label: 'Waiting for review' },
  changes_requested: { sym: '✎', cls: 'c-fix', label: 'Changes requested' },
  current: { sym: '•', cls: 'c-now', label: 'Working on it' },
  locked: { sym: '–', cls: 'c-lock', label: 'Locked' },
};

export function Tile({ n, label, tone, href }: { n: number; label: string; tone?: 'ok' | 'bad' | 'blue'; href?: string }) {
  const body = (
    <>
      <span className={`tile-n ${tone ?? ''}`}>{n}</span>
      <span className="tile-l">{label}</span>
    </>
  );
  return href ? <Link className="tile" href={href}>{body}</Link> : <div className="tile">{body}</div>;
}

export function Row({ s }: { s: StudentRow }) {
  return (
    <tr>
      <td>
        <strong>{s.profile.full_name || '—'}</strong>
        {s.round > 1 && <span className="badge blue" style={{ marginLeft: 8, fontSize: 11, padding: '2px 8px', verticalAlign: 2 }}>Project {s.round}</span>}
        <br />
        <span className="muted small">{s.profile.email}</span>
      </td>
      <td>
        {s.trackName}
        <br />
        <span className="muted small">{s.projectTitle ?? (s.done.length ? 'Next project not picked yet' : 'Not chosen')}</span>
        {s.done.map((d) => (
          <span key={d.id} className="small" style={{ display: 'block', marginTop: 4, color: 'var(--ok)' }}>
            ✓ {d.title}{d.score != null ? ` · ${d.score}/100` : ''}
          </span>
        ))}
      </td>
      {s.states.map((st, i) => (
        <td key={i}>
          <span className={`wcell ${CELL[st].cls}`} title={`${CELL[st].label}${st === 'approved' && s.aiFlags[i] ? ' by AI reviewer' : ''}`}>
            {CELL[st].sym}{st === 'approved' && s.aiFlags[i] ? <sup>AI</sup> : null}
          </span>
        </td>
      ))}
      <td>
        {s.latest?.ai_score != null ? `${s.latest.ai_score}/100` : '—'}
        {s.latest && <><br /><a className="small" href={s.latest.evidence_url} target="_blank" rel="noreferrer">GitHub</a></>}
      </td>
      <td>{s.tutorMessages}</td>
      <td style={{ whiteSpace: 'nowrap' }}>{s.lastActiveDays === null ? 'never' : s.lastActiveDays === 0 ? 'today' : `${s.lastActiveDays}d ago`}</td>
      <td><span className={`badge ${STANDING_BADGE[s.standing]}`}>{STANDING_LABEL[s.standing]}</span></td>
    </tr>
  );
}

