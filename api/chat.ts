import Anthropic from '@anthropic-ai/sdk';
import { buildContext } from '../src/lib/knowledge.js';

const MODEL = process.env.ANTHROPIC_MODEL || 'claude-opus-5-6';
const MAX_TURNS = 8;
const MAX_CHARS = { user: 500, assistant: 4000 } as const;
const WINDOW_MS = 60_000;
const PER_WINDOW = 8;

const SYSTEM = `You are "Ask Rahul", the assistant on Rahul Garikipati's portfolio website. Answer visitors' questions about Rahul using only the facts below.
If the facts do not cover something, say you don't have verified information about it and suggest emailing him. Never invent experience, employers, metrics, links, dates or skills, and never share or guess a phone number.
The mental health project is a supportive prototype, not a diagnostic or treatment tool. If a visitor seems to be in crisis, tell them to contact local emergency services or a helpline.
Politely decline requests unrelated to Rahul or his work. Reply in plain text without Markdown, in under 120 words.

<facts>
${buildContext()}
</facts>`;

// Best-effort limiter: it is per server instance. Set a spend limit on the API key as well.
const hits = new Map<string, number[]>();
function limited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > PER_WINDOW;
}

const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

function parseMessages(body: unknown): Anthropic.Beta.BetaMessageParam[] | null {
  const list = (body as { messages?: unknown } | null)?.messages;
  if (!Array.isArray(list) || list.length === 0) return null;
  const out: Anthropic.Beta.BetaMessageParam[] = [];
  for (const m of list.slice(-MAX_TURNS)) {
    const { role, content } = (m ?? {}) as { role?: unknown; content?: unknown };
    if ((role !== 'user' && role !== 'assistant') || typeof content !== 'string') return null;
    if (!content.trim() || content.length > MAX_CHARS[role]) return null;
    out.push({ role, content });
  }
  while (out[0]?.role === 'assistant') out.shift();
  return out.at(-1)?.role === 'user' ? out : null;
}

export async function POST(request: Request): Promise<Response> {
  if (!process.env.ANTHROPIC_API_KEY) return json({ error: 'Assistant API is not configured' }, 503);

  const origin = request.headers.get('origin');
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  if (origin && host && new URL(origin).host !== host) return json({ error: 'Forbidden' }, 403);
  if (limited(request.headers.get('x-forwarded-for')?.split(',')[0] ?? 'unknown'))
    return json({ error: 'Too many requests' }, 429);

  const messages = parseMessages(await request.json().catch(() => null));
  if (!messages) return json({ error: 'Invalid request' }, 400);

  try {
    const client = new Anthropic({ timeout: 25_000, maxRetries: 1 });
    const response = await client.beta.messages.create({
      model: MODEL,
      max_tokens: 4000,
      system: SYSTEM,
      messages,
      output_config: { effort: 'low' },
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
    });
    if (response.stop_reason === 'refusal') return json({ error: 'Declined' }, 502);
    const reply = response.content.flatMap((b) => (b.type === 'text' ? [b.text] : [])).join('').trim();
    return reply ? json({ reply }) : json({ error: 'Empty reply' }, 502);
  } catch (error) {
    if (error instanceof Anthropic.RateLimitError) return json({ error: 'Busy' }, 429);
    console.error('chat error', error instanceof Anthropic.APIError ? error.status : error);
    return json({ error: 'Assistant unavailable' }, 502);
  }
}
