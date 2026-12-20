import { normalizeCards, normalizePiles, RANKS, SUITS } from '../src/utils/cardPoints.js';

/** Vercel Function: photo of a player's tricks (or of the whole table, mode "table") → recognised cards via Gemini. The key never leaves the server. */

interface Env {
  key?: string;
  model?: string;
}

// ~4.5 MB of base64 — Vercel's request body limit; the client downsizes photos well below it.
const MAX_BODY = 6_000_000;
const DEFAULT_MODEL = 'gemini-flash-latest';
const RETRY_MS = 1000;

const PROMPT = `The photo shows playing cards from a 32-card deck (7, 8, 9, 10, J, Q, K, A in four suits), usually fanned out and overlapping.
List every card you can identify, each one once. Use rank "J" for jack (В), "Q" for queen (Д), "K" for king (К), "A" for ace (Т).
Suits: ♠ spades, ♥ hearts, ♦ diamonds, ♣ clubs. If no cards are visible, return an empty list.`;

const CARDS = {
  type: 'ARRAY',
  items: {
    type: 'OBJECT',
    properties: { rank: { type: 'STRING', enum: [...RANKS] }, suit: { type: 'STRING', enum: [...SUITS] } },
    required: ['rank', 'suit'],
  },
};
const SCHEMA = { type: 'OBJECT', properties: { cards: CARDS }, required: ['cards'] };

// mode "table": one photo of the whole table — every player's tricks plus the leftover deck cards.
const TABLE_PROMPT = `${PROMPT}
The photo shows the whole table: several separate piles of cards (each player's tricks fanned out, plus a small group of leftover cards).
Return each pile separately, ordered left to right, then top to bottom. For each pile give a short position in English ("left", "center", "top right"…).
Every card belongs to exactly one pile. A small group of 1–3 cards set apart is a pile of its own.`;
const TABLE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    piles: {
      type: 'ARRAY',
      items: { type: 'OBJECT', properties: { position: { type: 'STRING' }, cards: CARDS }, required: ['position', 'cards'] },
    },
  },
  required: ['piles'],
};

const json = (body: unknown, status = 200) => Response.json(body, { status });

export async function handleRecognize(request: Request, env: Env): Promise<Response> {
  // Only our own page may spend the quota: same-origin fetches always carry Origin on POST.
  const origin = request.headers.get('origin') ?? '';
  if (!URL.canParse(origin) || new URL(origin).host !== new URL(request.url).host) {
    return json({ error: 'forbidden' }, 403);
  }
  if (!env.key) return json({ error: 'config' }, 500);

  const raw = await request.text();
  if (raw.length > MAX_BODY) return json({ error: 'tooLarge' }, 413);
  let image: unknown;
  let mimeType: unknown;
  let mode: unknown;
  try {
    ({ image, mimeType, mode } = JSON.parse(raw));
  } catch {
    return json({ error: 'bad' }, 400);
  }
  if (typeof image !== 'string' || !image || typeof mimeType !== 'string' || !mimeType.startsWith('image/')) {
    return json({ error: 'bad' }, 400);
  }

  const table = mode === 'table';
  const model = env.model || DEFAULT_MODEL;
  const call = () =>
    fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': env.key as string },
      body: JSON.stringify({
        contents: [{ parts: [{ inline_data: { mime_type: mimeType, data: image } }, { text: table ? TABLE_PROMPT : PROMPT }] }],
        generationConfig: { responseMimeType: 'application/json', responseSchema: table ? TABLE_SCHEMA : SCHEMA, temperature: 0 },
      }),
    }).catch(() => null);
  let res = await call();
  // 503 "high demand" from Gemini is common and short-lived: one retry saves a re-shoot at the table.
  if (res?.status === 503) {
    await new Promise((r) => setTimeout(r, RETRY_MS));
    res = await call();
  }

  if (res?.status === 429) return json({ error: 'quota' }, 429);
  if (!res?.ok) return json({ error: 'failed' }, 502);
  try {
    const data = await res.json();
    const parsed = JSON.parse(data.candidates[0].content.parts[0].text);
    return json(table ? { piles: normalizePiles(parsed.piles) } : { cards: normalizeCards(parsed.cards) });
  } catch {
    return json({ error: 'failed' }, 502);
  }
}

export async function POST(request: Request): Promise<Response> {
  return handleRecognize(request, { key: process.env.GEMINI_API_KEY, model: process.env.GEMINI_MODEL });
}
