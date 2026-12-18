/** Drawn sticker characters, defined once in `StickerDefs` as `#st-<id>`. */
export type StickerId = 'rabbit' | 'bear' | 'dog' | 'dulcimer';
export type Suit = '♠' | '♥' | '♦' | '♣';

const SUITS: Suit[] = ['♠', '♥', '♦', '♣'];
const STICKER_SUIT: Record<StickerId, Suit> = { rabbit: '♥', bear: '♠', dog: '♦', dulcimer: '♣' };

/** Known players: emoji prefixed to the typed name and/or a drawn sticker avatar. */
const EASTER_EGGS: Array<{ keywords: string[]; emoji?: string; sticker?: StickerId }> = [
  { keywords: ['заєць', 'заєц', 'заец', 'заець', 'косой'], emoji: '🐰', sticker: 'rabbit' },
  { keywords: ['бая', 'кот'], emoji: '😸' },
  { keywords: ['киш', 'кіш'], emoji: '🐻', sticker: 'bear' },
  { keywords: ['сірко', 'сирко'], emoji: '🐶', sticker: 'dog' },
  { keywords: ['горох'], emoji: '🫛' },
  { keywords: ['ося'], emoji: '🥥' },
  { keywords: ['цимбал'], sticker: 'dulcimer' },
];

const findEgg = (key: string) => EASTER_EGGS.find(({ keywords }) => keywords.includes(key));

export const applyEasterEgg = (value: string): string => {
  const emoji = findEgg(value.trim().toLowerCase())?.emoji;
  return emoji ? `${emoji} ${value}` : value;
};

/** Name as typed, minus the emoji prefix that `applyEasterEgg` adds. */
const bareName = (name: string) =>
  name
    .replace(/^[^\p{L}]+/u, '')
    .trim()
    .toLowerCase();

/** Sticker for a player name; skips the emoji prefix that `applyEasterEgg` adds. */
export const stickerOf = (name: string): StickerId | null => findEgg(bareName(name))?.sticker ?? null;

/** Card suit behind the avatar: fixed for drawn characters, stable per name for everyone else. */
export const suitOf = (name: string): Suit => {
  const sticker = stickerOf(name);
  if (sticker) return STICKER_SUIT[sticker];
  const hash = Array.from(bareName(name)).reduce((h, c) => (h * 31 + (c.codePointAt(0) ?? 0)) >>> 0, 7);
  return SUITS[hash % SUITS.length];
};
