import Link from 'next/link';
import type { Res } from '@/content/learning';

const KIND_CLASS: Record<Res['kind'], string> = {
  Guide: 'k-guide',
  Course: 'k-course',
  Video: 'k-video',
  Docs: 'k-docs',
  Practice: 'k-practice',
  Tool: 'k-tool',
  Article: 'k-article',
};

/** "Before you start" + "Learn it here" for one week. */
export default function WeekLearning({
  prereqs,
  learn,
  heading = 'Before you start',
}: {
  prereqs: string[];
  learn: Res[];
  heading?: string;
}) {
  return (
    <div className="learn">
      <div>
        <h3 className="learn-h">{heading}</h3>
        <p className="small muted" style={{ margin: '2px 0 8px' }}>You should be comfortable with:</p>
        <ul className="learn-pre">
          {prereqs.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      </div>
      <div>
        <h3 className="learn-h">Learn it here</h3>
        <p className="small muted" style={{ margin: '2px 0 8px' }}>Free, picked for this week’s tasks:</p>
        <ul className="learn-res">
          {learn.map((r) => (
            <li key={r.url}>
              {r.url.startsWith('/') ? (
                <Link href={r.url}>{r.label}</Link>
              ) : (
                <a href={r.url} target="_blank" rel="noreferrer">
                  {r.label}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              )}
              <span className={`kind ${KIND_CLASS[r.kind]}`}>{r.kind}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
