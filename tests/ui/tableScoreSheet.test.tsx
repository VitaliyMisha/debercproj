// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import '../../src/i18n';
import { TableScoreSheet } from '../../src/components/TableScoreSheet';

vi.mock('../../src/utils/compressImage', () => ({
  compressImage: async () => ({ image: 'AAAA', mimeType: 'image/jpeg' }),
}));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const players = [
  { id: 1, name: 'Бая', winCount: 0 },
  { id: 2, name: 'Горох', winCount: 0 },
  { id: 3, name: 'Ося', winCount: 0 },
];
const piles = [
  {
    position: 'left',
    cards: [
      { rank: 'J', suit: '♠' },
      { rank: 'A', suit: '♥' },
    ],
  },
  { position: 'center', cards: [{ rank: '10', suit: '♦' }] },
  { position: 'right', cards: [{ rank: 'K', suit: '♣' }] },
  { position: 'bottom', cards: [{ rank: '7', suit: '♥' }] },
];
const shoot = () =>
  fireEvent.change(screen.getByTestId('table-photo-input'), { target: { files: [new File(['x'], 'p.jpg', { type: 'image/jpeg' })] } });

describe('TableScoreSheet', () => {
  it('splits one table photo into piles, lets you assign owners and writes everyone at once', async () => {
    const fetchMock = vi.fn(async (_url: string, _init: RequestInit) => Response.json({ piles }));
    vi.stubGlobal('fetch', fetchMock);
    const onApply = vi.fn();
    render(<TableScoreSheet players={players} trump="♠" onTrump={() => {}} onApply={onApply} onClose={() => {}} />);
    shoot();
    expect(await screen.findByText(/Не знайдено 27 з 32/)).toBeTruthy();
    expect(JSON.parse(String(fetchMock.mock.calls[0]?.[1].body)).mode).toBe('table');

    // Piles go to players left to right; the extra one is nobody's.
    expect(screen.getByRole('button', { name: 'Купка 1 — Бая' }).getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByRole('button', { name: 'Купка 4 — нічия' }).getAttribute('aria-pressed')).toBe('true');

    fireEvent.click(screen.getByRole('button', { name: 'Купка 3 — Горох' }));
    fireEvent.click(screen.getByRole('button', { name: 'Остання взятка — Ося' }));
    fireEvent.click(screen.getByRole('button', { name: 'Вписати всім' }));
    // Бая 20+11, Горох 10+4, Ося only the last trick.
    expect(onApply).toHaveBeenCalledWith({ 1: 31, 2: 14, 3: 10 });
  });

  it('needs a trump before writing', () => {
    render(<TableScoreSheet players={players} trump={null} onTrump={() => {}} onApply={() => {}} onClose={() => {}} />);
    expect((screen.getByRole('button', { name: 'Вписати всім' }) as HTMLButtonElement).disabled).toBe(true);
  });

  it('will not write anything until a photo is recognised', () => {
    const onApply = vi.fn();
    render(<TableScoreSheet players={players} trump="♠" onTrump={() => {}} onApply={onApply} onClose={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: 'Остання взятка — Ося' }));
    const apply = screen.getByRole('button', { name: 'Вписати всім' }) as HTMLButtonElement;
    expect(apply.disabled).toBe(true);
    expect(screen.getByText('Спершу зроби фото столу')).toBeTruthy();
    fireEvent.click(apply);
    expect(onApply).not.toHaveBeenCalled();
  });
});
