import { afterEach, describe, expect, it, vi } from 'vitest';
import { handleRecognize } from '../api/recognize';

const env = { key: 'test-key', model: 'm' };
const req = (body: unknown, origin: string | null = 'https://deberc.app') =>
  new Request('https://deberc.app/api/recognize', {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...(origin ? { origin } : {}) },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
const gemini = (status: number, text?: string) =>
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response(JSON.stringify(text ? { candidates: [{ content: { parts: [{ text }] } }] } : {}), { status }))
  );

afterEach(() => vi.unstubAllGlobals());

describe('handleRecognize', () => {
  it('returns normalised cards from Gemini', async () => {
    gemini(
      200,
      JSON.stringify({
        cards: [
          { rank: 'J', suit: '♠' },
          { rank: 'J', suit: '♠' },
          { rank: '6', suit: '♥' },
        ],
      })
    );
    const res = await handleRecognize(req({ image: 'AAAA', mimeType: 'image/jpeg' }), env);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ cards: [{ rank: 'J', suit: '♠' }] });
    const [url, init] = (fetch as unknown as ReturnType<typeof vi.fn>).mock.calls[0];
    expect(url).toContain('/models/m:generateContent');
    expect(init.headers['x-goog-api-key']).toBe('test-key');
  });

  it('500 config when the key is missing', async () => {
    const res = await handleRecognize(req({ image: 'AAAA', mimeType: 'image/jpeg' }), { key: undefined });
    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ error: 'config' });
  });

  it('403 for a foreign or missing Origin', async () => {
    expect((await handleRecognize(req({ image: 'A', mimeType: 'image/jpeg' }, 'https://evil.com'), env)).status).toBe(403);
    expect((await handleRecognize(req({ image: 'A', mimeType: 'image/jpeg' }, null), env)).status).toBe(403);
  });

  it('413 for an oversized body', async () => {
    const res = await handleRecognize(req({ image: 'A'.repeat(6_000_001), mimeType: 'image/jpeg' }), env);
    expect(res.status).toBe(413);
  });

  it('400 for a bad body', async () => {
    expect((await handleRecognize(req('not json'), env)).status).toBe(400);
    expect((await handleRecognize(req({ image: 'A', mimeType: 'text/html' }), env)).status).toBe(400);
  });

  it('429 quota when Gemini rate-limits', async () => {
    gemini(429);
    const res = await handleRecognize(req({ image: 'AAAA', mimeType: 'image/jpeg' }), env);
    expect(res.status).toBe(429);
    expect(await res.json()).toEqual({ error: 'quota' });
  });

  it('502 failed when Gemini answers garbage', async () => {
    gemini(200, 'not json');
    const res = await handleRecognize(req({ image: 'AAAA', mimeType: 'image/jpeg' }), env);
    expect(res.status).toBe(502);
    expect(await res.json()).toEqual({ error: 'failed' });
  });

  it('retries once when Gemini is overloaded (503)', async () => {
    vi.useFakeTimers();
    const ok = { candidates: [{ content: { parts: [{ text: JSON.stringify({ cards: [{ rank: 'A', suit: '♥' }] }) }] } }] };
    const f = vi
      .fn()
      .mockResolvedValueOnce(new Response('{}', { status: 503 }))
      .mockResolvedValueOnce(Response.json(ok));
    vi.stubGlobal('fetch', f);
    const pending = handleRecognize(req({ image: 'AAAA', mimeType: 'image/jpeg' }), env);
    await vi.advanceTimersByTimeAsync(1000);
    const res = await pending;
    vi.useRealTimers();
    expect(f).toHaveBeenCalledTimes(2);
    expect(await res.json()).toEqual({ cards: [{ rank: 'A', suit: '♥' }] });
  });
});

describe('handleRecognize table mode', () => {
  it('asks Gemini for piles and returns them normalised', async () => {
    gemini(
      200,
      JSON.stringify({
        piles: [
          { position: 'left', cards: [{ rank: 'J', suit: '♠' }] },
          {
            position: 'right',
            cards: [
              { rank: 'J', suit: '♠' },
              { rank: '7', suit: '♥' },
            ],
          },
        ],
      })
    );
    const res = await handleRecognize(req({ image: 'AAAA', mimeType: 'image/jpeg', mode: 'table' }), env);
    expect(await res.json()).toEqual({
      piles: [
        { position: 'left', cards: [{ rank: 'J', suit: '♠' }] },
        { position: 'right', cards: [{ rank: '7', suit: '♥' }] },
      ],
    });
    const body = JSON.parse((fetch as unknown as ReturnType<typeof vi.fn>).mock.calls[0][1].body);
    expect(body.generationConfig.responseSchema.required).toEqual(['piles']);
  });
});
