import { compressImage } from './compressImage';

export type PhotoError = 'quota' | 'offline' | 'empty' | 'failed' | 'config';

/** Photo → /api/recognize. Table photos keep more pixels: 30+ small cards in one frame. */
export async function recognizePhoto(file: File, mode?: 'table'): Promise<{ data: Record<string, unknown> } | { error: PhotoError }> {
  if (!navigator.onLine) return { error: 'offline' };
  try {
    const res = await fetch('/api/recognize', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ...(await compressImage(file, mode ? 2400 : undefined)), mode }),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) return { error: ['quota', 'config'].includes(body.error) ? body.error : 'failed' };
    return { data: body };
  } catch {
    return { error: 'offline' };
  }
}
