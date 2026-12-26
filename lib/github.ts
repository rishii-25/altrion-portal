// Reads what a student submitted on GitHub so the AI reviewer can check it.
// Public repositories only. Set GITHUB_TOKEN (a token with no extra permissions) to raise the API limit.

export type RepoFile = { path: string; content: string; truncated: boolean };
/** Latest GitHub Actions run of each workflow on the submitted branch (e.g. test, gds, precheck). */
export type Check = { name: string; status: string; conclusion: string | null; when: string };
export type Snapshot =
  | { ok: true; repo: string; ref: string; scope: string; files: RepoFile[]; otherFiles: string[]; totalFiles: number; checks: Check[] }
  | { ok: false; reason: 'bad_link' | 'not_found' | 'empty' | 'error'; message: string };

const TEXT_EXT = /\.(v|sv|vh|svh|vhd|vhdl|xdc|tcl|sdc|py|ipynb|ino|c|h|cpp|hpp|cc|md|txt|json|ya?ml|xml|launch|urdf|xacro|sdf|world|asc|cir|sp|net|m|js|ts|tsx|html|css|sh|cfg|ini|toml|cmake|mk|ld|s|asm|hex|coe|mem|csv|dbc|log|rpt)$/i;
const SKIP_DIR = /(^|\/)(node_modules|\.git|__pycache__|\.ipynb_checkpoints|venv|\.venv|build|install|log|dist|\.pio|\.runs|\.sim|\.cache|\.hw|\.ip_user_files|project_\d+\.gen|project_\d+\.srcs\/sources_1\/ip)\//i;
const PRIORITY = [/readme/i, /\.(v|sv|vhd|vhdl|py|ipynb|ino|c|cpp|h|asm|asc|launch|urdf)$/i, /\.(xdc|sdc|tcl|md|txt|log|rpt|ya?ml|json|xml|cir|sp|m)$/i];
const MAX_FILES = 25;
const PER_FILE = 9000;
const TOTAL = 80000;

function headers(): HeadersInit {
  const h: Record<string, string> = { Accept: 'application/vnd.github+json', 'User-Agent': 'altrion-portal' };
  const t = process.env.GITHUB_TOKEN?.trim();
  if (t) h.Authorization = `Bearer ${t}`;
  return h;
}

export function parseGitHubUrl(url: string): { owner: string; repo: string; ref?: string; path: string; kind: 'repo' | 'tree' | 'blob' | 'commit' } | null {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  if (u.hostname !== 'github.com') return null;
  const parts = u.pathname.split('/').filter(Boolean).map(decodeURIComponent);
  if (parts.length < 2) return null;
  const [owner, rawRepo, kind, ...rest] = parts;
  const repo = rawRepo.replace(/\.git$/, '');
  if (!kind) return { owner, repo, path: '', kind: 'repo' };
  if ((kind === 'tree' || kind === 'blob') && rest.length) return { owner, repo, ref: rest[0], path: rest.slice(1).join('/'), kind };
  if (kind === 'commit' && rest.length) return { owner, repo, ref: rest[0], path: '', kind: 'commit' };
  return { owner, repo, path: '', kind: 'repo' };
}

function notebookToText(raw: string): string {
  try {
    const nb = JSON.parse(raw);
    const cells: string[] = [];
    for (const c of nb.cells ?? []) {
      const src = Array.isArray(c.source) ? c.source.join('') : String(c.source ?? '');
      if (c.cell_type === 'markdown') cells.push(`# [markdown]\n${src}`);
      else {
        let out = '';
        for (const o of c.outputs ?? []) {
          const t = o.text ?? o.data?.['text/plain'];
          if (t) out += (Array.isArray(t) ? t.join('') : String(t)).slice(0, 400) + '\n';
          if (o.data?.['image/png']) out += '[plot/image output]\n';
          if (o.output_type === 'error') out += `[error] ${o.ename}: ${o.evalue}\n`;
        }
        cells.push(`# [code]\n${src}${out ? `\n# [output]\n${out}` : ''}`);
      }
    }
    return cells.join('\n\n');
  } catch {
    return raw;
  }
}

async function getJson(url: string) {
  const res = await fetch(url, { headers: headers(), cache: 'no-store' });
  return { status: res.status, data: res.ok ? await res.json() : null };
}

export async function fetchSnapshot(url: string): Promise<Snapshot> {
  const p = parseGitHubUrl(url);
  if (!p) return { ok: false, reason: 'bad_link', message: 'The link is not a GitHub repository link.' };
  const base = `https://api.github.com/repos/${p.owner}/${p.repo}`;
  try {
    let ref = p.ref;
    if (!ref) {
      const r = await getJson(base);
      if (r.status === 404) return { ok: false, reason: 'not_found', message: 'The repository was not found. Check the link and make sure the repository is Public.' };
      if (!r.data) return { ok: false, reason: 'error', message: `GitHub returned ${r.status}.` };
      ref = r.data.default_branch as string;
    }
    const t = await getJson(`${base}/git/trees/${encodeURIComponent(ref)}?recursive=1`);
    if (t.status === 404 || t.status === 409) return { ok: false, reason: t.status === 409 ? 'empty' : 'not_found', message: t.status === 409 ? 'The repository is empty.' : 'The branch, folder or repository was not found, or the repository is private.' };
    if (!t.data) return { ok: false, reason: 'error', message: `GitHub returned ${t.status}.` };

    const all: { path: string; type: string; size?: number }[] = t.data.tree ?? [];
    let scope = p.path;
    // A file link: look at its folder.
    if (p.kind === 'blob' && scope.includes('/')) scope = scope.slice(0, scope.lastIndexOf('/'));
    else if (p.kind === 'blob') scope = '';
    const inScope = all.filter((f) => f.type === 'blob' && (!scope || f.path === scope || f.path.startsWith(scope + '/')) && !SKIP_DIR.test(f.path + '/'));
    if (!inScope.length) return { ok: false, reason: 'empty', message: scope ? `The folder "${scope}" was not found or has no files.` : 'The repository has no files.' };
    // Always include the repository README for context.
    const rootReadme = all.find((f) => f.type === 'blob' && /^readme(\.md|\.txt)?$/i.test(f.path));
    if (rootReadme && !inScope.includes(rootReadme)) inScope.unshift(rootReadme);

    const text = inScope.filter((f) => TEXT_EXT.test(f.path) || /readme/i.test(f.path));
    const rank = (path: string) => {
      if (p.kind === 'blob' && path === p.path) return -1;
      const i = PRIORITY.findIndex((re) => re.test(path));
      return i < 0 ? 9 : i;
    };
    text.sort((a, b) => rank(a.path) - rank(b.path) || (a.size ?? 0) - (b.size ?? 0));

    // Download in parallel (8 at a time) so a big repo doesn't eat the review's time budget.
    const picked = text.slice(0, MAX_FILES);
    const raw: (string | null)[] = new Array(picked.length).fill(null);
    for (let s = 0; s < picked.length; s += 8) {
      await Promise.all(
        picked.slice(s, s + 8).map(async (f, k) => {
          try {
            const res = await fetch(`https://raw.githubusercontent.com/${p.owner}/${p.repo}/${encodeURIComponent(ref!)}/${f.path.split('/').map(encodeURIComponent).join('/')}`, { cache: 'no-store', signal: AbortSignal.timeout(8000) });
            if (res.ok) raw[s + k] = await res.text();
          } catch {
            /* skip this file */
          }
        })
      );
    }
    const files: RepoFile[] = [];
    let total = 0;
    picked.forEach((f, n) => {
      let content = raw[n];
      if (content === null || total >= TOTAL) return;
      if (/\.ipynb$/i.test(f.path)) content = notebookToText(content);
      const limit = /\.(csv|hex|json)$/i.test(f.path) ? 1500 : PER_FILE;
      const truncated = content.length > limit || total + content.length > TOTAL;
      content = content.slice(0, Math.min(limit, TOTAL - total));
      total += content.length;
      files.push({ path: f.path, content, truncated });
    });
    const checks = await fetchChecks(base, ref);
    const included = new Set(files.map((f) => f.path));
    const otherFiles = inScope.filter((f) => !included.has(f.path)).map((f) => f.path).slice(0, 80);
    return { ok: true, repo: `${p.owner}/${p.repo}`, ref, scope: scope || '(whole repository)', files, otherFiles, totalFiles: inScope.length, checks };
  } catch (e) {
    return { ok: false, reason: 'error', message: e instanceof Error ? e.message : 'Could not reach GitHub.' };
  }
}

/** Latest run per workflow on this branch. Empty when the repo has no Actions or GitHub can't be reached. */
async function fetchChecks(base: string, ref: string): Promise<Check[]> {
  try {
    const r = await getJson(`${base}/actions/runs?branch=${encodeURIComponent(ref)}&per_page=30`);
    const runs: { name?: string; status?: string; conclusion?: string | null; created_at?: string }[] = r.data?.workflow_runs ?? [];
    const seen = new Map<string, Check>();
    for (const run of runs) {
      const name = run.name || 'workflow';
      if (!seen.has(name)) seen.set(name, { name, status: run.status || 'unknown', conclusion: run.conclusion ?? null, when: (run.created_at || '').slice(0, 10) });
    }
    return Array.from(seen.values()).slice(0, 8);
  } catch {
    return [];
  }
}

/**
 * Quick check at submit time: is the repository public and does the linked folder have files?
 * Returns ok:false only when GitHub clearly says no; network trouble or rate limits never block a submission.
 */
/**
 * Catches the two link mistakes that make a review look wrong: a link frozen at an old commit
 * (…/tree/9e1a88e…/week1, so newer work is invisible) and a folder for a different week
 * (a "week1" link submitted for Week 2). `week` is 1-based. Returns a message to show, or null.
 */
export function wrongLinkReason(url: string, week: number): string | null {
  const p = parseGitHubUrl(url);
  if (!p || p.kind === 'repo' || p.kind === 'commit') return null;
  const fix = `Open your Week ${week} folder on GitHub (on the main branch) and copy the link from the address bar. It should look like github.com/${p.owner}/${p.repo}/tree/main/week${week}`;
  if (p.ref && /^[0-9a-f]{7,40}$/i.test(p.ref)) {
    return `This link points to an old saved version of your repository (commit ${p.ref.slice(0, 7)}), so anything you uploaded after it won’t be reviewed. ${fix}`;
  }
  for (const seg of p.path.split('/')) {
    const m = seg.match(/^(?:week|wk|milestone)[\s_-]?0*(\d{1,2})$/i);
    if (m && Number(m[1]) !== week) {
      return `This link points to your “${seg}” folder, but you’re submitting Week ${week}. ${fix}`;
    }
  }
  return null;
}

export async function checkGitHubLink(url: string): Promise<{ ok: true } | { ok: false; message: string } | { ok: 'unknown' }> {
  const p = parseGitHubUrl(url);
  if (!p) return { ok: false, message: 'That isn’t a GitHub repository link. It should look like https://github.com/your-name/your-repo/tree/main/week1' };
  if (p.kind === 'commit') return { ok: true };
  const base = `https://api.github.com/repos/${p.owner}/${p.repo}`;
  try {
    const r = await getJson(base);
    if (r.status === 404) {
      return { ok: false, message: `We can’t open github.com/${p.owner}/${p.repo}. Check the link, and make sure the repository is Public (repo Settings → General → Danger Zone → Change visibility).` };
    }
    if (!r.data) return { ok: 'unknown' };
    const ref = p.ref || (r.data.default_branch as string);
    const t = await getJson(`${base}/git/trees/${encodeURIComponent(ref)}?recursive=1`);
    if (t.status === 409) return { ok: false, message: 'Your repository is empty. Upload this week’s folder first, then submit.' };
    if (t.status === 404) return { ok: false, message: `The branch “${ref}” wasn’t found in your repository. Open the folder on GitHub and copy the link from the address bar.` };
    if (!t.data) return { ok: 'unknown' };
    const files: { path: string; type: string }[] = (t.data.tree ?? []).filter((f: { type: string }) => f.type === 'blob');
    let scope = p.path;
    if (p.kind === 'blob') scope = scope.includes('/') ? scope.slice(0, scope.lastIndexOf('/')) : '';
    if (!files.length) return { ok: false, message: 'Your repository has no files yet. Upload this week’s folder first, then submit.' };
    if (scope && !files.some((f) => f.path === scope || f.path.startsWith(scope + '/'))) {
      return { ok: false, message: `The folder “${scope}” isn’t in your repository on branch “${ref}”. Check the folder name (it’s case-sensitive) and that you committed it, then copy the link from the address bar.` };
    }
    return { ok: true };
  } catch {
    return { ok: 'unknown' };
  }
}
