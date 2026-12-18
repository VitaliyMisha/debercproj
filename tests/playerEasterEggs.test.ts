import { describe, expect, it } from 'vitest';
import { applyEasterEgg, stickerOf, suitOf } from '../src/utils/playerEasterEggs';

describe('applyEasterEgg', () => {
  it('prefixes the emoji for a known name, case- and space-insensitive', () => {
    expect(applyEasterEgg('Заєць')).toBe('🐰 Заєць');
    expect(applyEasterEgg(' кіш ')).toBe('🐻  кіш ');
    expect(applyEasterEgg('Сирко')).toBe('🐶 Сирко');
  });

  it('leaves unknown names and names without an emoji untouched', () => {
    expect(applyEasterEgg('Андрій')).toBe('Андрій');
    expect(applyEasterEgg('Цимбал')).toBe('Цимбал');
  });
});

describe('stickerOf', () => {
  it('maps known players to their drawn sticker', () => {
    expect(stickerOf('Заєць')).toBe('rabbit');
    expect(stickerOf('Кіш')).toBe('bear');
    expect(stickerOf('Сірко')).toBe('dog');
    expect(stickerOf('Цимбал')).toBe('dulcimer');
  });

  it('ignores the emoji prefix added by applyEasterEgg', () => {
    expect(stickerOf('🐰 Заєць')).toBe('rabbit');
    expect(stickerOf(applyEasterEgg('киш'))).toBe('bear');
  });

  it('returns null for players without a drawn character', () => {
    expect(stickerOf('Андрій')).toBeNull();
    expect(stickerOf('😸 Бая')).toBeNull();
    expect(stickerOf('')).toBeNull();
  });
});

describe('suitOf', () => {
  it('gives known players their fixed suit, emoji prefix ignored', () => {
    expect(suitOf('Заєць')).toBe('♥');
    expect(suitOf('🐻 Кіш')).toBe('♠');
    expect(suitOf('Сирко')).toBe('♦');
    expect(suitOf('Цимбал')).toBe('♣');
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
