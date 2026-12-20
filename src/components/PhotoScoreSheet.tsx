import { Camera, Check, Minus, Plus } from 'lucide-react';
import type React from 'react';
import { type ChangeEvent, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Player } from '../types';
import {
  type Card,
  type Combos,
  cardPoints,
  cardsPoints,
  combosPoints,
  normalizeCards,
  RANKS,
  SUITS,
  type Suit,
} from '../utils/cardPoints';
import { compressImage } from '../utils/compressImage';
import { BottomSheet } from './BottomSheet';

type PhotoError = 'quota' | 'offline' | 'empty' | 'failed' | 'config';

interface PhotoScoreSheetProps {
  player: Player;
  /** Shared by every player of the round; null until someone picks it. */
  trump: Suit | null;
  onTrump: (suit: Suit) => void;
  onApply: (points: number) => void;
  onClose: () => void;
}

const isRed = (suit: Suit) => suit === '♥' || suit === '♦';
const NO_COMBOS: Combos = { lastTrick: false, bela: false, terz: 0, deberc: 0 };

export const PhotoScoreSheet: React.FC<PhotoScoreSheetProps> = ({ player, trump, onTrump, onApply, onClose }) => {
  const { t } = useTranslation();
  const fileRef = useRef<HTMLInputElement>(null);
  const [cards, setCards] = useState<Card[]>([]);
  const [combos, setCombos] = useState<Combos>(NO_COMBOS);
  const [loading, setLoading] = useState(false);
  const [shot, setShot] = useState(false);
  const [error, setError] = useState<PhotoError | null>(null);
  const [picking, setPicking] = useState(false);

  const label = (c: Card) => `${t(`photo.ranks.${c.rank}`, { defaultValue: c.rank })}${c.suit}`;
  const total = trump ? cardsPoints(cards, trump) + combosPoints(combos) : 0;

  const recognise = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // same file again → still a change
    if (!file) return;
    setShot(true);
    setError(null);
    if (!navigator.onLine) return setError('offline');
    setLoading(true);
    try {
      const res = await fetch('/api/recognize', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(await compressImage(file)),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) return setError(['quota', 'config'].includes(body.error) ? body.error : 'failed');
      const found = normalizeCards(body.cards);
      setCards(found);
      if (found.length === 0) setError('empty');
    } catch {
      setError('offline');
    } finally {
      setLoading(false);
    }
  };

  const missing = SUITS.flatMap((suit) => RANKS.map((rank) => ({ rank, suit }))).filter(
    (c) => !cards.some((x) => x.rank === c.rank && x.suit === c.suit)
  );

  const counter = (key: 'terz' | 'deberc', each: number) => (
    <div className="flex items-center justify-between py-2 border-b border-white/5">
      <span className="text-sm text-white">
        {t(`photo.${key}`)} <span className="text-white/40 text-xs">×{each}</span>
      </span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label={t('photo.less', { name: t(`photo.${key}`) })}
          onClick={() => setCombos((c) => ({ ...c, [key]: Math.max(0, c[key] - 1) }))}
          className="w-8 h-8 rounded-lg border border-white/20 grid place-items-center text-white/80"
        >
          <Minus size={14} />
        </button>
        <span className="w-5 text-center font-bold text-white">{combos[key]}</span>
        <button
          type="button"
          aria-label={t('photo.more', { name: t(`photo.${key}`) })}
          onClick={() => setCombos((c) => ({ ...c, [key]: c[key] + 1 }))}
          className="w-8 h-8 rounded-lg border border-white/20 grid place-items-center text-white/80"
        >
          <Plus size={14} />
        </button>
      </div>
    </div>
  );

  const toggle = (key: 'lastTrick' | 'bela', bonus: number) => (
    <button
      type="button"
      aria-pressed={combos[key]}
      onClick={() => setCombos((c) => ({ ...c, [key]: !c[key] }))}
      className="w-full flex items-center justify-between py-2 border-b border-white/5 text-left"
    >
      <span className="text-sm text-white">
        {t(`photo.${key}`)} <span className="text-white/40 text-xs">+{bonus}</span>
      </span>
      <span
        className={`w-6 h-6 rounded-md border grid place-items-center ${combos[key] ? 'bg-score-pos border-score-pos text-felt' : 'border-white/30'}`}
      >
        {combos[key] && <Check size={14} strokeWidth={3} />}
      </span>
    </button>
  );

  const cardFace = (c: Card, extra = '') =>
    `w-10 h-14 rounded-md bg-[#fdfdf8] font-bold text-sm leading-tight flex flex-col items-center justify-center shadow ${
      isRed(c.suit) ? 'text-red-600' : 'text-neutral-900'
    } ${extra}`;

  return (
    <BottomSheet onClose={onClose} ariaLabelledBy="photo-sheet-title">
      <h3 id="photo-sheet-title" className="text-white font-display text-lg mb-3">
        {t('photo.title', { name: player.name })}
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

      <p className="text-xs uppercase tracking-wider text-white/50 mt-4 mb-1.5">{t('photo.photoLabel')}</p>
      <input
        ref={fileRef}
        data-testid="photo-input"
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
        {loading ? t('photo.loading') : shot ? t('photo.retake') : t('photo.take')}
      </button>
      {error && (
        <p role="alert" className="mt-2 px-3 py-2 rounded-xl text-sm bg-score-neg/15 border border-score-neg/30 text-red-200">
          {t(`photo.errors.${error}`)}
        </p>
      )}

      <p className="text-xs uppercase tracking-wider text-white/50 mt-4 mb-1.5">{t('photo.recognized', { n: cards.length })}</p>
      <div className="flex flex-wrap gap-1.5">
        {cards.map((c, i) => (
          <button
            key={c.rank + c.suit}
            type="button"
            aria-label={t('photo.remove', { card: label(c) })}
            onClick={() => setCards((all) => all.filter((_, j) => j !== i))}
            className={cardFace(c, `relative ${c.suit === trump ? 'outline outline-2 outline-gold-to outline-offset-1' : ''}`)}
          >
            {label(c)}
            {trump && cardPoints(c, trump) > 0 && (
              <span className="absolute -bottom-1.5 -right-1.5 text-[9px] px-1 rounded-full bg-primary text-white">
                {cardPoints(c, trump)}
              </span>
            )}
          </button>
        ))}
        <button
          type="button"
          aria-label={t('photo.addCard')}
          aria-expanded={picking}
          onClick={() => setPicking((p) => !p)}
          className="w-10 h-14 rounded-md border border-dashed border-white/30 text-white/60 grid place-items-center"
        >
          <Plus size={18} />
        </button>
      </div>
      {picking && (
        <div className="mt-2 grid grid-cols-8 gap-1">
          {missing.map((c) => (
            <button
              key={c.rank + c.suit}
              type="button"
              aria-label={t('photo.addOne', { card: label(c) })}
              onClick={() => setCards((all) => [...all, c])}
              className={cardFace(c, 'w-auto h-10 text-xs')}
            >
              {label(c)}
            </button>
          ))}
        </div>
      )}

      <p className="text-xs uppercase tracking-wider text-white/50 mt-4 mb-1">{t('photo.combos')}</p>
      {toggle('lastTrick', 10)}
      {toggle('bela', 20)}
      {counter('terz', 20)}
      {counter('deberc', 50)}

      <div className="mt-3 p-3 rounded-xl bg-white/5 flex items-baseline justify-between text-sm text-white/60">
        <span>{t('photo.breakdown', { cards: trump ? cardsPoints(cards, trump) : 0, combos: combosPoints(combos) })}</span>
        <span className="font-display text-2xl text-score-pos">{total}</span>
      </div>
      <button
        type="button"
        disabled={!trump}
        onClick={() => onApply(total)}
        className="mt-3 w-full py-3.5 rounded-xl font-bold text-neutral-900 bg-gradient-to-r from-gold-from to-gold-to disabled:opacity-40"
      >
        {t('photo.apply', { n: total, name: player.name })}
      </button>
    </BottomSheet>
  );
};
