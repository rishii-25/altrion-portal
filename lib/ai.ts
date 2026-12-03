// One small wrapper so the tutor can run on Gemini or Claude, chosen by AI_PROVIDER.
// Runs on the server only: API keys never reach the browser.

export type ChatTurn = { role: 'user' | 'assistant'; content: string };

// Room for the model's internal "thinking" plus a ~150-word reply.
const MAX_TOKENS = 2048;

// Tried in order if the configured model is unavailable to this key or project.
const GEMINI_FALLBACKS = ['gemini-3.5-flash-lite', 'gemini-3.8-flash', 'gemini-3.1-flash-lite'];

type GenOpts = { json?: boolean; maxTokens?: number; temperature?: number };

export async function generateReply(system: string, turns: ChatTurn[]): Promise<string> {
  const provider = (process.env.AI_PROVIDER || 'gemini').toLowerCase();
  if (provider === 'anthropic') return anthropic(system, turns);
  return gemini(system, turns);
}

/** One-shot request that must answer with a JSON object (used by the AI reviewer). */
export async function generateJson<T = unknown>(system: string, user: string): Promise<T> {
  const provider = (process.env.AI_PROVIDER || 'gemini').toLowerCase();
  const turns: ChatTurn[] = [{ role: 'user', content: user }];
  const raw =
    provider === 'anthropic'
      ? await anthropic(system + '\n\nRespond with one JSON object only, no other text.', turns, { maxTokens: 4096, temperature: 0.2 })
      : await gemini(system, turns, { json: true, maxTokens: 8192, temperature: 0.2 });
  const start = raw.indexOf('{');
  const end = raw.lastIndexOf('}');
  if (start < 0 || end <= start) throw new Error('AI did not return JSON');
  return JSON.parse(raw.slice(start, end + 1)) as T;
}

async function gemini(system: string, turns: ChatTurn[], opts: GenOpts = {}): Promise<string> {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) throw new Error('GEMINI_API_KEY is not set');
  const preferred = process.env.AI_MODEL?.trim();
  const models = [...new Set([preferred, ...GEMINI_FALLBACKS].filter(Boolean) as string[])];

  let lastError = '';
  for (const model of models) {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: 'POST',
        // Works for both key formats (AIza… and the newer AQ.… auth keys).
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: turns.map((t) => ({ role: t.role === 'assistant' ? 'model' : 'user', parts: [{ text: t.content }] })),
          generationConfig: {
            maxOutputTokens: opts.maxTokens ?? MAX_TOKENS,
            temperature: opts.temperature ?? 0.4,
            ...(opts.json ? { responseMimeType: 'application/json' } : {}),
          },
        }),
      }
    );
    const raw = await res.text();
    if (!res.ok) {
      lastError = `Gemini ${model} error ${res.status}: ${raw.slice(0, 300)}`;
      console.error(lastError);
      // A bad key or quota problem will not be fixed by another model.
      if (res.status === 401 || res.status === 429) break;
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
