// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import '../../src/i18n';

vi.mock('../../src/config/firebase', () => ({ db: {} }));
vi.mock('firebase/database', () => ({
  ref: () => ({}),
  set: () => {},
  remove: () => {},
  onValue: () => () => {},
  onDisconnect: () => ({ remove: () => {}, cancel: () => {} }),
}));
vi.mock('../../src/utils/compressImage', () => ({
  compressImage: async () => ({ image: 'AAAA', mimeType: 'image/jpeg' }),
}));

import App from '../../src/App';

Element.prototype.scrollIntoView = vi.fn();

beforeEach(() => localStorage.clear());
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

// Regression: App's onScoreChange spread a stale `scores`, so writing several players at once kept only the last.
it('table photo writes every player into the round at once', async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole('button', { name: '3 гравці' }));
  for (const [i, name] of ['Бая', 'Горох', 'Ося'].entries()) await user.type(screen.getByPlaceholderText(`Гравець ${i + 1}`), name);
  await user.click(screen.getByRole('button', { name: '🎴 Почати гру' }));

  vi.stubGlobal(
    'fetch',
    vi.fn(async () =>
      Response.json({
        piles: [
          { position: 'left', cards: [{ rank: 'A', suit: '♥' }] },
          { position: 'center', cards: [{ rank: '10', suit: '♥' }] },
          { position: 'right', cards: [{ rank: 'K', suit: '♥' }] },
        ],
      })
    )
  );
  await user.click(screen.getByRole('button', { name: 'Одне фото на всіх' }));
  await user.click(screen.getByRole('button', { name: 'Козир ♠' }));
  fireEvent.change(screen.getByTestId('table-photo-input'), { target: { files: [new File(['x'], 'p.jpg', { type: 'image/jpeg' })] } });
  await screen.findByRole('button', { name: 'Купка 3 — Ося' });
  await user.click(screen.getByRole('button', { name: 'Вписати всім' }));

  const value = (name: string) => (screen.getByLabelText(new RegExp(`Рахунок для ${name}`)) as HTMLInputElement).value;
  expect([value('Бая'), value('Горох'), value('Ося')]).toEqual(['11', '10', '4']);
});
