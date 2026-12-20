import { describe, expect, it } from 'vitest';
import {
  type Card,
  cardPoints,
  cardsPoints,
  combosPoints,
  missingCards,
  normalizeCards,
  normalizePiles,
  RANKS,
  SUITS,
} from '../src/utils/cardPoints';

const deck: Card[] = SUITS.flatMap((suit) => RANKS.map((rank) => ({ rank, suit })));

describe('cardPoints', () => {
  it('a full deck is worth 152 whatever the trump', () => {
    for (const trump of SUITS) expect(cardsPoints(deck, trump)).toBe(152);
  });

  it('jack and nine are worth more in trump', () => {
    expect(cardPoints({ rank: 'J', suit: '♠' }, '♠')).toBe(20);
    expect(cardPoints({ rank: 'J', suit: '♠' }, '♥')).toBe(2);
    expect(cardPoints({ rank: '9', suit: '♥' }, '♥')).toBe(14);
    expect(cardPoints({ rank: '9', suit: '♥' }, '♠')).toBe(0);
    expect(cardPoints({ rank: 'A', suit: '♦' }, '♠')).toBe(11);
    expect(cardPoints({ rank: '7', suit: '♣' }, '♣')).toBe(0);
  });
});

describe('combosPoints', () => {
  it('sums last trick, bela, terz and deberc', () => {
    expect(combosPoints({ lastTrick: true, bela: true, terz: 1, deberc: 1 })).toBe(100);
    expect(combosPoints({ lastTrick: false, bela: false, terz: 2, deberc: 0 })).toBe(40);
  });
});

describe('normalizeCards', () => {
  it('keeps valid cards, drops junk and duplicates', () => {
    expect(
      normalizeCards([
        { rank: 'J', suit: '♠' },
        { rank: 'j', suit: '♠' },
        { rank: '10', suit: '♥' },
        { rank: '6', suit: '♥' },
        { rank: 'A', suit: 's' },
        null,
        'A♠',
      ])
    ).toEqual([
      { rank: 'J', suit: '♠' },
      { rank: '10', suit: '♥' },
    ]);
  });

  it('returns [] for non-arrays', () => {
    expect(normalizeCards({ cards: 1 })).toEqual([]);
  });
});

describe('normalizePiles', () => {
  it('keeps piles in order, drops junk, a card counts only in its first pile, empty piles go', () => {
    expect(
      normalizePiles([
        {
          position: 'left',
          cards: [
            { rank: 'J', suit: '♠' },
            { rank: '6', suit: '♥' },
          ],
        },
        { position: 'right', cards: [{ rank: 'J', suit: '♠' }] },
        { position: 'deck', cards: [{ rank: 'a', suit: '♦' }] },
        'junk',
      ])
    ).toEqual([
      { position: 'left', cards: [{ rank: 'J', suit: '♠' }] },
      { position: 'deck', cards: [{ rank: 'A', suit: '♦' }] },
    ]);
    expect(normalizePiles(null)).toEqual([]);
  });
});

describe('missingCards', () => {
  it('lists deck cards nobody has', () => {
    expect(missingCards(deck.slice(2))).toEqual(deck.slice(0, 2));
    expect(missingCards(deck)).toEqual([]);
  });
});
