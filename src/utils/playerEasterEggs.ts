/** Drawn sticker characters, defined once in `StickerDefs` as `#st-<id>`. */
export type StickerId = 'rabbit' | 'bear' | 'dog' | 'dulcimer';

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

/** Sticker for a player name; skips the emoji prefix that `applyEasterEgg` adds. */
export const stickerOf = (name: string): StickerId | null =>
  findEgg(
    name
      .replace(/^[^\p{L}]+/u, '')
      .trim()
      .toLowerCase()
  )?.sticker ?? null;
