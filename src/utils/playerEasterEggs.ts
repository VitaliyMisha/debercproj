/** Drawn sticker characters, defined once in `StickerDefs` as `#st-<id>`. */
export type StickerId = 'rabbit' | 'bear' | 'dog' | 'dulcimer' | 'cat' | 'pea' | 'coconut';
export type Suit = '♠' | '♥' | '♦' | '♣';

const SUITS: Suit[] = ['♠', '♥', '♦', '♣'];
const STICKER_SUIT: Record<StickerId, Suit> = { rabbit: '♥', bear: '♠', dog: '♦', dulcimer: '♣', cat: '♥', pea: '♣', coconut: '♦' };

/** Known players who get a drawn sticker avatar. */
const EASTER_EGGS: Array<{ keywords: string[]; sticker: StickerId }> = [
  { keywords: ['заєць', 'заєц', 'заец', 'заець', 'косой'], sticker: 'rabbit' },
  { keywords: ['киш', 'кіш'], sticker: 'bear' },
  { keywords: ['сірко', 'сирко'], sticker: 'dog' },
  { keywords: ['цимбал'], sticker: 'dulcimer' },
  { keywords: ['бая'], sticker: 'cat' },
  { keywords: ['горох'], sticker: 'pea' },
  { keywords: ['ося'], sticker: 'coconut' },
];

const findEgg = (key: string) => EASTER_EGGS.find(({ keywords }) => keywords.includes(key));

/** Emoji the app used to prefix to known names before sticker avatars replaced them. */
const LEGACY_EGG_PREFIX = /^(?:🐰|😸|🥷|🐻|🐶|🫛|🥥)\s*/u;

/** Drops that legacy prefix from stored names; emoji a player typed themselves stay. */
export const stripEggEmoji = (name: string): string => name.replace(LEGACY_EGG_PREFIX, '');

/** Lower-cased name without any leading emoji / symbols. */
const bareName = (name: string) =>
  name
    .replace(/^[^\p{L}]+/u, '')
    .trim()
    .toLowerCase();

/** Sticker for a player name; skips any emoji prefix. */
export const stickerOf = (name: string): StickerId | null => findEgg(bareName(name))?.sticker ?? null;

/** Card suit behind the avatar: fixed for drawn characters, stable per name for everyone else. */
export const suitOf = (name: string): Suit => {
  const sticker = stickerOf(name);
  if (sticker) return STICKER_SUIT[sticker];
  const hash = Array.from(bareName(name)).reduce((h, c) => (h * 31 + (c.codePointAt(0) ?? 0)) >>> 0, 7);
  return SUITS[hash % SUITS.length];
};
