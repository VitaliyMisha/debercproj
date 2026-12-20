// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import '../../src/i18n';
import { PhotoScoreSheet } from '../../src/components/PhotoScoreSheet';

vi.mock('../../src/utils/compressImage', () => ({
  compressImage: async () => ({ image: 'AAAA', mimeType: 'image/jpeg' }),
}));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const player = { id: 1, name: 'Заєць', winCount: 0 };
const respond = (status: number, body: unknown) =>
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => Response.json(body, { status }))
  );
const shoot = () =>
  fireEvent.change(screen.getByTestId('photo-input'), { target: { files: [new File(['x'], 'p.jpg', { type: 'image/jpeg' })] } });

describe('PhotoScoreSheet', () => {
  it('sums recognised cards with the trump, lets you remove one and applies the total', async () => {
    respond(200, {
      cards: [
        { rank: 'J', suit: '♠' },
        { rank: '9', suit: '♠' },
        { rank: 'A', suit: '♥' },
      ],
    });
    const onApply = vi.fn();
    render(<PhotoScoreSheet player={player} trump="♠" onTrump={() => {}} onApply={onApply} onClose={() => {}} />);
    shoot();
    expect(await screen.findByRole('button', { name: /Вписати 45/ })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Прибрати В♠/ }));
    fireEvent.click(screen.getByRole('button', { name: /Бела/ }));
    fireEvent.click(screen.getByRole('button', { name: /Вписати 45/ })); // 14 + 11 + 20
    expect(onApply).toHaveBeenCalledWith(45);
  });

  it('adds a card by hand', async () => {
    respond(200, { cards: [] });
    render(<PhotoScoreSheet player={player} trump="♥" onTrump={() => {}} onApply={() => {}} onClose={() => {}} />);
    shoot();
    expect(await screen.findByText(/Карт на фото не знайдено/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Додати карту' }));
    fireEvent.click(screen.getByRole('button', { name: 'Додати Т♥' }));
    expect(screen.getByRole('button', { name: /Вписати 11/ })).toBeTruthy();
  });

  it('explains an exhausted Gemini quota', async () => {
    respond(429, { error: 'quota' });
    render(<PhotoScoreSheet player={player} trump="♠" onTrump={() => {}} onApply={() => {}} onClose={() => {}} />);
    shoot();
    expect(await screen.findByText(/Ліміт Gemini на сьогодні вичерпано/)).toBeTruthy();
  });

  it('asks for a trump before applying', () => {
    render(<PhotoScoreSheet player={player} trump={null} onTrump={() => {}} onApply={() => {}} onClose={() => {}} />);
    expect(screen.getByText(/Оберіть козир/)).toBeTruthy();
  });
});
