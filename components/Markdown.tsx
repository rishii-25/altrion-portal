// Tiny, safe Markdown for tutor replies: paragraphs, lists, code, bold, links.
// Builds React elements only, never raw HTML, so model output cannot inject markup.
import { Fragment, type ReactNode } from 'react';

const INLINE = /(`[^`\n]+`)|\*\*([^*\n]+)\*\*|\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)|(https?:\/\/[^\s)<]+[^\s)<.,;:!?'"])/g;

function inline(text: string, key: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let i = 0;
  for (const m of text.matchAll(INLINE)) {
    const at = m.index ?? 0;
    if (at > last) out.push(text.slice(last, at));
    const k = `${key}-${i++}`;
    if (m[1]) out.push(<code key={k}>{m[1].slice(1, -1)}</code>);
    else if (m[2]) out.push(<strong key={k}>{m[2]}</strong>);
    else if (m[3]) out.push(<a key={k} href={m[4]} target="_blank" rel="noreferrer">{m[3]}</a>);
    else if (m[5]) out.push(<a key={k} href={m[5]} target="_blank" rel="noreferrer">{m[5]}</a>);
    last = at + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export default function Markdown({ text }: { text: string }) {
  const lines = text.replace(/\r/g, '').split('\n');
  const blocks: ReactNode[] = [];
  let i = 0;
  let b = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }

    if (line.trim().startsWith('```')) {
      const code: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) code.push(lines[i++]);
      i++;
      blocks.push(<pre key={b++}><code>{code.join('\n')}</code></pre>);
      continue;
    }

    const bullet = /^\s*[-*•]\s+/;
    const num = /^\s*\d+[.)]\s+/;
    if (bullet.test(line) || num.test(line)) {
      const ordered = num.test(line);
      const re = ordered ? num : bullet;
      const items: string[] = [];
      while (i < lines.length && re.test(lines[i])) items.push(lines[i++].replace(re, ''));
      const kids = items.map((it, j) => <li key={j}>{inline(it, `${b}-${j}`)}</li>);
      blocks.push(ordered ? <ol key={b++}>{kids}</ol> : <ul key={b++}>{kids}</ul>);
      continue;
    }

    const heading = /^#{1,4}\s+/;
    if (heading.test(line)) {
      blocks.push(<p key={b++} className="md-h">{inline(line.replace(heading, ''), `${b}`)}</p>);
      i++;
      continue;
    }

    const para: string[] = [];
    while (i < lines.length && lines[i].trim() && !bullet.test(lines[i]) && !num.test(lines[i]) && !heading.test(lines[i]) && !lines[i].trim().startsWith('```')) {
      para.push(lines[i++]);
    }
    blocks.push(
      <p key={b++}>
        {para.map((p, j) => (
          <Fragment key={j}>
            {j > 0 && <br />}
            {inline(p, `${b}-${j}`)}
          </Fragment>
        ))}
      </p>
    );
  }
  return <>{blocks}</>;
}
