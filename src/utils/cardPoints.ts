import type { Suit } from './playerEasterEggs';

export type { Suit };
export const SUITS: readonly Suit[] = ['♠', '♥', '♦', '♣'];
export const RANKS = ['7', '8', '9', '10', 'J', 'Q', 'K', 'A'] as const;
export type Rank = (typeof RANKS)[number];
export interface Card {
  rank: Rank;
  suit: Suit;
}
export interface Combos {
  lastTrick: boolean;
  bela: boolean;
  terz: number;
  deberc: number;
}

const TRUMP: Partial<Record<Rank, number>> = { J: 20, '9': 14, A: 11, '10': 10, K: 4, Q: 3 };
const PLAIN: Partial<Record<Rank, number>> = { A: 11, '10': 10, K: 4, Q: 3, J: 2 };

export const cardPoints = (card: Card, trump: Suit): number => (card.suit === trump ? TRUMP : PLAIN)[card.rank] ?? 0;

export const cardsPoints = (cards: Card[], trump: Suit): number => cards.reduce((sum, c) => sum + cardPoints(c, trump), 0);

export const combosPoints = (c: Combos): number => (c.lastTrick ? 10 : 0) + (c.bela ? 20 : 0) + c.terz * 20 + c.deberc * 50;

/** Model output is untrusted: keep only known 32-deck cards, once each. */
export const normalizeCards = (raw: unknown): Card[] => {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const cards: Card[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const rank = String((item as { rank?: unknown }).rank).toUpperCase() as Rank;
    const suit = String((item as { suit?: unknown }).suit) as Suit;
    if (!RANKS.includes(rank) || !SUITS.includes(suit) || seen.has(rank + suit)) continue;
    seen.add(rank + suit);
    cards.push({ rank, suit });
  }
  return cards;
};

export interface Pile {
  /** Where the model saw it ("left", "top right"…): helps tell piles apart on screen. */
  position: string;
  cards: Card[];
}

/** One table photo → piles. A card is real only once, so a repeat in a later pile is dropped; empty piles go. */
export const normalizePiles = (raw: unknown): Pile[] => {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const piles: Pile[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const cards = normalizeCards((item as { cards?: unknown }).cards).filter((c) => !seen.has(c.rank + c.suit));
    for (const c of cards) seen.add(c.rank + c.suit);
    if (cards.length) piles.push({ position: String((item as { position?: unknown }).position ?? '').slice(0, 30), cards });
  }
  return piles;
};

export const missingCards = (cards: Card[]): Card[] =>
  SUITS.flatMap((suit) => RANKS.map((rank) => ({ rank, suit }))).filter((c) => !cards.some((x) => x.rank === c.rank && x.suit === c.suit));
