import { Camera, Minus, Plus } from 'lucide-react';
import type React from 'react';
import { type ChangeEvent, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Player } from '../types';
import {
  type Card,
  cardPoints,
  cardsPoints,
  combosPoints,
  missingCards,
  normalizePiles,
  type Pile,
  SUITS,
  type Suit,
} from '../utils/cardPoints';
import { type PhotoError, recognizePhoto } from '../utils/recognizePhoto';
import { BottomSheet } from './BottomSheet';

interface TableScoreSheetProps {
  players: Player[];
  trump: Suit | null;
  onTrump: (suit: Suit) => void;
  /** Points per player id; only players who own a pile or a combo are included. */
  onApply: (points: Record<number, number>) => void;
  onClose: () => void;
}

const isRed = (suit: Suit) => suit === '♥' || suit === '♦';
const chipCls = (on: boolean) =>
  `h-7 px-2.5 rounded-full text-xs font-bold border transition-all ${
    on ? 'bg-gradient-to-br from-gold-to to-gold-from text-neutral-900 border-gold-to' : 'bg-white/5 border-white/15 text-white/70'
  }`;

/** One photo of the whole table: every player's tricks as separate piles, plus the leftover deck cards. */
export const TableScoreSheet: React.FC<TableScoreSheetProps> = ({ players, trump, onTrump, onApply, onClose }) => {
  const { t } = useTranslation();
  const fileRef = useRef<HTMLInputElement>(null);
  const [piles, setPiles] = useState<Pile[]>([]);
  /** pile index → player id; null = nobody's (the deck leftovers). */
  const [owners, setOwners] = useState<(number | null)[]>([]);
  const [lastTrick, setLastTrick] = useState<number | null>(null);
  const [bela, setBela] = useState<number | null>(null);
  const [terz, setTerz] = useState<Record<number, number>>({});
  const [deberc, setDeberc] = useState<Record<number, number>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<PhotoError | null>(null);

  const label = (c: Card) => `${t(`photo.ranks.${c.rank}`, { defaultValue: c.rank })}${c.suit}`;

  const recognise = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError(null);
    setLoading(true);
    const result = await recognizePhoto(file, 'table');
    setLoading(false);
    if ('error' in result) return setError(result.error);
    const found = normalizePiles(result.data.piles);
    setPiles(found);
    // Model orders piles left to right, players usually sit that way too; extra piles are the deck.
    setOwners(found.map((_, i) => players[i]?.id ?? null));
    if (found.length === 0) setError('empty');
  };

  const totals = players.map((p) => {
    const cards = piles.flatMap((pile, i) => (owners[i] === p.id ? pile.cards : []));
    const combos = combosPoints({ lastTrick: lastTrick === p.id, bela: bela === p.id, terz: terz[p.id] ?? 0, deberc: deberc[p.id] ?? 0 });
    const cardSum = trump ? cardsPoints(cards, trump) : 0;
    return { p, counts: owners.includes(p.id) || combos > 0, cardSum, combos, total: cardSum + combos };
  });
  const missing = piles.length ? missingCards(piles.flatMap((pile) => pile.cards)) : [];

  const step = (set: typeof setTerz, id: number, d: number) => set((m) => ({ ...m, [id]: Math.max(0, (m[id] ?? 0) + d) }));
  const counter = (key: 'terz' | 'deberc', values: Record<number, number>, set: typeof setTerz, p: Player) => (
    <span className="flex items-center gap-1">
      <span className="text-white/50 text-xs">{t(`photo.${key}`)}</span>
      <button
        type="button"
        aria-label={t('photo.less', { name: t('photo.table.comboFor', { combo: t(`photo.${key}`), name: p.name }) })}
        onClick={() => step(set, p.id, -1)}
        className="w-6 h-6 rounded-md border border-white/20 grid place-items-center text-white/80"
      >
        <Minus size={12} />
      </button>
      <span className="w-4 text-center font-bold text-white text-sm">{values[p.id] ?? 0}</span>
      <button
        type="button"
        aria-label={t('photo.more', { name: t('photo.table.comboFor', { combo: t(`photo.${key}`), name: p.name }) })}
        onClick={() => step(set, p.id, 1)}
        className="w-6 h-6 rounded-md border border-white/20 grid place-items-center text-white/80"
      >
        <Plus size={12} />
      </button>
    </span>
  );
  // Last trick and bela happen once per hand: picking a player moves it from whoever had it.
  const once = (key: 'lastTrick' | 'bela', value: number | null, set: (v: number | null) => void, p: Player) => (
    <button
      type="button"
      aria-pressed={value === p.id}
      aria-label={t('photo.table.comboFor', { combo: t(`photo.${key}`), name: p.name })}
      onClick={() => set(value === p.id ? null : p.id)}
      className={chipCls(value === p.id)}
    >
      {t(`photo.${key}`)}
    </button>
  );

  return (
    <BottomSheet onClose={onClose} ariaLabelledBy="table-sheet-title">
      <h3 id="table-sheet-title" className="text-white font-display text-lg mb-3">
        {t('photo.table.title')}
      </h3>

      <p className="text-xs uppercase tracking-wider text-white/50 mb-1.5">{t('photo.trump')}</p>
      <div className="flex gap-2">
        {SUITS.map((suit) => (
          <button
            key={suit}
            type="button"
            aria-pressed={trump === suit}
            aria-label={t('photo.trumpSuit', { suit })}
            onClick={() => onTrump(suit)}
            className={`flex-1 h-11 rounded-xl border text-2xl transition-all ${
              trump === suit
                ? 'border-gold-to bg-gradient-to-br from-gold-to to-gold-from text-neutral-900'
                : `border-white/15 bg-white/5 ${isRed(suit) ? 'text-red-500' : 'text-white'}`
            }`}
          >
            {suit}
          </button>
        ))}
      </div>
      {!trump && <p className="text-xs text-token-b mt-1.5">{t('photo.chooseTrump')}</p>}

      <p className="text-xs text-white/50 mt-4 mb-1.5">{t('photo.table.hint')}</p>
      <input
        ref={fileRef}
        data-testid="table-photo-input"
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={recognise}
      />
      <button
        type="button"
        disabled={loading}
        onClick={() => fileRef.current?.click()}
        className="w-full h-12 rounded-xl border border-dashed border-gold-to/50 text-gold-to font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
      >
        <Camera size={18} />
        {loading ? t('photo.loading') : piles.length ? t('photo.retake') : t('photo.take')}
      </button>
      {error && (
        <p role="alert" className="mt-2 px-3 py-2 rounded-xl text-sm bg-score-neg/15 border border-score-neg/30 text-red-200">
          {t(`photo.errors.${error}`)}
        </p>
      )}

      {piles.map((pile, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: piles never reorder; cards inside can all be removed
        <div key={i} className="mt-3 p-2.5 rounded-xl bg-white/5">
          <p className="text-xs text-white/50 mb-1.5">
            {t('photo.table.pile', { n: i + 1 })} · {pile.position} · {trump ? cardsPoints(pile.cards, trump) : '—'}
          </p>
          <div className="flex flex-wrap gap-1 mb-2">
            {pile.cards.map((c) => (
              <button
                key={c.rank + c.suit}
                type="button"
                aria-label={t('photo.remove', { card: label(c) })}
                onClick={() => setPiles((all) => all.map((x, j) => (j === i ? { ...x, cards: x.cards.filter((y) => y !== c) } : x)))}
                className={`w-8 h-11 rounded bg-[#fdfdf8] font-bold text-xs leading-tight grid place-items-center shadow ${
                  isRed(c.suit) ? 'text-red-600' : 'text-neutral-900'
                } ${c.suit === trump ? 'outline outline-2 outline-gold-to' : ''}`}
                title={trump ? String(cardPoints(c, trump)) : undefined}
              >
                {label(c)}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[...players.map((p) => ({ id: p.id as number | null, name: p.name })), { id: null, name: t('photo.table.nobody') }].map(
              (o) => (
                <button
                  key={String(o.id)}
                  type="button"
                  aria-pressed={owners[i] === o.id}
                  aria-label={t('photo.table.owner', { n: i + 1, name: o.name })}
                  onClick={() => setOwners((all) => all.map((x, j) => (j === i ? o.id : x)))}
                  className={chipCls(owners[i] === o.id)}
                >
                  {o.name}
                </button>
              )
            )}
          </div>
        </div>
      ))}

      {piles.length > 0 && (
        <p className={`mt-2 text-xs ${missing.length ? 'text-token-b' : 'text-score-pos'}`}>
          {missing.length
            ? t('photo.table.missing', { n: missing.length, cards: missing.map(label).join(' ') })
            : t('photo.table.allFound')}
        </p>
      )}

      <p className="text-xs uppercase tracking-wider text-white/50 mt-4 mb-1">{t('photo.combos')}</p>
      {totals.map(({ p, counts, cardSum, combos, total }) => (
        <div key={p.id} className="py-2 border-b border-white/5">
          <div className="flex items-baseline justify-between">
            <span className="text-sm text-white">{p.name}</span>
            <span className="text-xs text-white/50">
              {counts ? (
                <>
                  {cardSum} + {combos} = <span className="font-display text-lg text-score-pos">{total}</span>
                </>
              ) : (
                '—'
              )}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2 mt-1.5">
            {once('lastTrick', lastTrick, setLastTrick, p)}
            {once('bela', bela, setBela, p)}
            {counter('terz', terz, setTerz, p)}
            {counter('deberc', deberc, setDeberc, p)}
          </div>
        </div>
      ))}

      {trump && piles.length === 0 && <p className="mt-3 text-xs text-token-b">{t('photo.table.needPhoto')}</p>}
      <button
        type="button"
        // No recognised piles → nothing to score: combos alone would overwrite real scores.
        disabled={!trump || piles.length === 0}
        onClick={() => onApply(Object.fromEntries(totals.filter((x) => x.counts).map((x) => [x.p.id, x.total])))}
        className="mt-3 w-full py-3.5 rounded-xl font-bold text-neutral-900 bg-gradient-to-r from-gold-from to-gold-to disabled:opacity-40"
      >
        {t('photo.table.apply')}
      </button>
    </BottomSheet>
  );
};
