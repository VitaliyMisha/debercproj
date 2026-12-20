import { describe, expect, it } from 'vitest';
import { stickerOf, stripEggEmoji, suitOf } from '../src/utils/playerEasterEggs';

describe('stripEggEmoji', () => {
  it('drops the emoji the app used to prefix to known names', () => {
    expect(stripEggEmoji('🐰 Заєць')).toBe('Заєць');
    expect(stripEggEmoji('🥷 Кіш')).toBe('Кіш');
    expect(stripEggEmoji('🐻  кіш ')).toBe('кіш ');
    expect(stripEggEmoji('😸 Бая')).toBe('Бая');
  });

  it('keeps names without it and emoji the player chose themselves', () => {
    expect(stripEggEmoji('Андрій')).toBe('Андрій');
    expect(stripEggEmoji('⭐ Оля')).toBe('⭐ Оля');
    expect(stripEggEmoji('Оля 🐰')).toBe('Оля 🐰');
  });
});

describe('stickerOf', () => {
  it('maps known players to their drawn sticker', () => {
    expect(stickerOf('Заєць')).toBe('rabbit');
    expect(stickerOf('Кіш')).toBe('bear');
    expect(stickerOf('Сірко')).toBe('dog');
    expect(stickerOf('Цимбал')).toBe('dulcimer');
    expect(stickerOf('Бая')).toBe('cat');
    expect(stickerOf('Горох')).toBe('pea');
    expect(stickerOf('Ося')).toBe('coconut');
  });

  it('ignores an old emoji prefix', () => {
    expect(stickerOf('🐰 Заєць')).toBe('rabbit');
    expect(stickerOf('🥷 киш')).toBe('bear');
    expect(stickerOf('😸 Бая')).toBe('cat');
    expect(stickerOf('🫛 горох')).toBe('pea');
    expect(stickerOf('🥥 Ося')).toBe('coconut');
  });

  it('returns null for players without a drawn character', () => {
    expect(stickerOf('Андрій')).toBeNull();
    expect(stickerOf('')).toBeNull();
  });
});

describe('suitOf', () => {
  it('gives known players their fixed suit, emoji prefix ignored', () => {
    expect(suitOf('Заєць')).toBe('♥');
    expect(suitOf('🐻 Кіш')).toBe('♠');
    expect(suitOf('Сирко')).toBe('♦');
    expect(suitOf('Цимбал')).toBe('♣');
    expect(suitOf('😸 Бая')).toBe('♥');
    expect(suitOf('Горох')).toBe('♣');
    expect(suitOf('Ося')).toBe('♦');
  });

  it('is stable per name for everyone else, ignoring case and spaces', () => {
    expect(['♠', '♥', '♦', '♣']).toContain(suitOf('Андрій'));
    expect(suitOf(' андрій ')).toBe(suitOf('Андрій'));
  });

  it('spreads other players over more than one suit', () => {
    const suits = new Set(['Андрій', 'Оля', 'Марта', 'Віталій', 'Петро', 'Іра'].map(suitOf));
    expect(suits.size).toBeGreaterThan(1);
  });
});
