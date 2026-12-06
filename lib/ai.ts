// One small wrapper so the tutor can run on Gemini or Claude, chosen by AI_PROVIDER.
// Runs on the server only: API keys never reach the browser.

export type ChatTurn = { role: 'user' | 'assistant'; content: string };

// Room for the model's internal "thinking" plus a ~150-word reply.
const MAX_TOKENS = 2048;

// Tried in order if the configured model is unavailable to this key or project.
const GEMINI_FALLBACKS = ['gemini-3.5-flash-lite', 'gemini-3.8-flash', 'gemini-3.1-flash-lite'];
// Models Google answered 404 for (retired or unknown): skipped for the life of this server instance.
const GONE = new Set<string>();

type GenOpts = { json?: boolean; maxTokens?: number; temperature?: number; apiKey?: string; light?: boolean; /** epoch ms: give up after this */ deadline?: number };

/** Thrown when a student's own key fails, so the caller can fall back to Altrion's key. */
export class KeyError extends Error {
  constructor(public kind: 'invalid' | 'quota', message: string) {
    super(message);
  }
}

/**
 * Tutor reply. With `apiKey` (a student's own Gemini key) it always uses Gemini with that key.
 * `light` asks the model to think less, which makes replies cheaper and faster.
 */
export async function generateReply(system: string, turns: ChatTurn[], opts: { apiKey?: string } = {}): Promise<string> {
  const provider = (process.env.AI_PROVIDER || 'gemini').toLowerCase();
  if (provider === 'anthropic' && !opts.apiKey) return anthropic(system, turns);
  return gemini(system, turns, { apiKey: opts.apiKey, light: true });
}

/** Checks a Gemini key with a free model-list call. */
export async function checkGeminiKey(apiKey: string): Promise<'ok' | 'invalid' | 'error'> {
  try {
    const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=1', { headers: { 'x-goog-api-key': apiKey } });
    if (res.ok) return 'ok';
    if ([400, 401, 403].includes(res.status)) return 'invalid';
    return 'error';
  } catch {
    return 'error';
  }
}

/** One-shot request that must answer with a JSON object (used by the AI reviewer). */
/** `apiKey`: a student's own Gemini key (else Altrion's). `deadline`: epoch ms to give up by. */
export async function generateJson<T = unknown>(system: string, user: string, o: { apiKey?: string; deadline?: number } = {}): Promise<T> {
  const provider = (process.env.AI_PROVIDER || 'gemini').toLowerCase();
  const turns: ChatTurn[] = [{ role: 'user', content: user }];
  const raw =
    provider === 'anthropic'
      ? await anthropic(system + '\n\nRespond with one JSON object only, no other text.', turns, { maxTokens: 4096, temperature: 0.2 })
      : await gemini(system, turns, { json: true, maxTokens: 8192, temperature: 0.2, apiKey: o.apiKey, deadline: o.deadline ?? Date.now() + 38000 });
  const start = raw.indexOf('{');
  const end = raw.lastIndexOf('}');
  if (start < 0 || end <= start) throw new Error('AI did not return JSON');
  return JSON.parse(raw.slice(start, end + 1)) as T;
}

async function gemini(system: string, turns: ChatTurn[], opts: GenOpts = {}): Promise<string> {
  const own = Boolean(opts.apiKey);
  const key = (opts.apiKey || process.env.GEMINI_API_KEY)?.trim();
  if (!key) throw new Error('GEMINI_API_KEY is not set');
  let thinkLow = Boolean(opts.light);
  const preferred = process.env.AI_MODEL?.trim();
  const all = [...new Set([preferred, ...GEMINI_FALLBACKS].filter(Boolean) as string[])];
  const models = all.filter((m) => !GONE.has(m)).length ? all.filter((m) => !GONE.has(m)) : all;

  let lastError = '';
  let sawQuota = false;
  for (let i = 0; i < models.length; i++) {
    const model = models[i];
    const left = opts.deadline ? opts.deadline - Date.now() : 0;
    if (opts.deadline && left < 4000) {
      lastError = lastError || 'Gemini took too long';
      break;
    }
    let res: Response;
    try {
      res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: 'POST',
        signal: opts.deadline ? AbortSignal.timeout(Math.max(3000, opts.deadline - Date.now())) : undefined,
        // Works for both key formats (AIza… and the newer AQ.… auth keys).
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: turns.map((t) => ({ role: t.role === 'assistant' ? 'model' : 'user', parts: [{ text: t.content }] })),
          generationConfig: {
            maxOutputTokens: opts.maxTokens ?? MAX_TOKENS,
            temperature: opts.temperature ?? 0.4,
            ...(opts.json ? { responseMimeType: 'application/json' } : {}),
            ...(thinkLow ? { thinkingConfig: { thinkingLevel: 'low' } } : {}),
          },
        }),
      }
    );
    } catch (e) {
      // Timed out or network error: try the next model while time remains.
      lastError = `Gemini ${model} request failed: ${e instanceof Error ? e.message : 'network error'}`;
      console.error(lastError);
      continue;
    }
    const raw = await res.text();
    if (!res.ok) {
      lastError = `Gemini ${model} error ${res.status}: ${raw.slice(0, 300)}`;
      console.error(own ? `Gemini ${model} error ${res.status} (student key)` : lastError);
      if (res.status === 404) GONE.add(model);
      // Some models don't accept the thinking setting: try the same model again without it.
      if (thinkLow && res.status === 400 && /thinking/i.test(raw)) {
        thinkLow = false;
        i--;
        continue;
      }
      if (own && (res.status === 400 && /API_KEY_INVALID|API key not valid/i.test(raw) || res.status === 401 || res.status === 403)) {
        throw new KeyError('invalid', 'The Gemini key is not valid.');
      }
      // Free limits are counted per model, so a busy model is worth skipping for the next one.
      if (res.status === 429) {
        sawQuota = true;
        continue;
      }
      // A bad key will not be fixed by another model.
      if (res.status === 401) break;
      continue;
    }
    let data: any;
    try {
      data = JSON.parse(raw);
    } catch {
      lastError = `Gemini ${model} returned invalid JSON`;
      continue;
    }
    const text = (data?.candidates?.[0]?.content?.parts || [])
      .filter((p: { text?: string; thought?: boolean }) => p.text && !p.thought)
      .map((p: { text: string }) => p.text)
      .join('');
    if (text.trim()) return text.trim();
    lastError = `Gemini ${model} returned an empty reply (finishReason: ${data?.candidates?.[0]?.finishReason ?? 'unknown'})`;
    console.error(lastError);
  }
  if (own && sawQuota) throw new KeyError('quota', 'The Gemini key reached its free limit.');
  throw new Error(lastError || 'Gemini request failed');
}

async function anthropic(system: string, turns: ChatTurn[], opts: GenOpts = {}): Promise<string> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) throw new Error('ANTHROPIC_API_KEY is not set');
  const model = process.env.AI_MODEL || 'claude-haiku-5-5';
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': key,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({ model, max_tokens: opts.maxTokens ?? MAX_TOKENS, temperature: opts.temperature, system, messages: turns }),
  });
  if (!res.ok) throw new Error(`Anthropic error ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const data = await res.json();
  const text = (data?.content || []).filter((b: { type: string }) => b.type === 'text').map((b: { text: string }) => b.text).join('');
  if (!text.trim()) throw new Error('Anthropic returned an empty reply');
  return text.trim();
}
