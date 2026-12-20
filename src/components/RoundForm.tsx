import { Camera } from 'lucide-react';
import type React from 'react';
import { type ChangeEvent, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import type { GameRulesConfig, Player } from '../types';
import type { Suit } from '../utils/cardPoints';
import { Avatar } from './Avatar';
import { PhotoScoreSheet } from './PhotoScoreSheet';
import { TableScoreSheet } from './TableScoreSheet';

interface RoundFormProps {
  players: Player[];
  scores: Record<string, string | number>;
  onScoreChange: (e: ChangeEvent<HTMLInputElement>, id: number) => void;
  onAddRound: () => void;
  roundNumber: number;
  isAddDisabled: boolean;
  gameRules?: GameRulesConfig;
  onChipClick?: (token: string) => void;
}

const TOKEN_HINTS = ['Б', 'ХВ', 'БХВ', 'ВІС'] as const;
/** БХВ (Б + ХВ in one cell) reads better on the chip with a plus. */
const chipLabel = (token: string) => (token === 'БХВ' ? 'Б+ХВ' : token);

const TOKEN_COLORS: Record<string, string> = {
  Б: 'text-token-b border-token-b/60 bg-token-b/10',
  ХВ: 'text-score-neg border-score-neg/60 bg-score-neg/10',
  БХВ: 'text-score-neg border-score-neg/60 bg-score-neg/10',
  ВІС: 'text-token-vis border-token-vis/60 bg-token-vis/10',
};

/* Колір чіпа-кнопки */
const CHIP_STYLES: Record<string, { bg: string; accent: string; textColor: string }> = {
  Б: { bg: '#78350F', accent: '#D97706', textColor: '#FCD34D' },
  ХВ: { bg: '#7F1D1D', accent: '#DC2626', textColor: '#FCA5A5' },
  БХВ: { bg: '#7C2D12', accent: '#EA580C', textColor: '#FDBA74' },
  ВІС: { bg: '#3B0764', accent: '#7C3AED', textColor: '#C4B5FD' },
};

const isTokenActive = (value: string, token: string): boolean => value.trim().toUpperCase() === token;

const RoundForm: React.FC<RoundFormProps> = ({
  players,
  scores,
  onScoreChange,
  onAddRound,
  roundNumber,
  isAddDisabled,
  gameRules,
  onChipClick,
}) => {
  const { t } = useTranslation();
  const allowVis = gameRules?.allowVis !== false;
  const placeholder = allowVis ? t('round.placeholder') : t('round.placeholderNoVis');
  const validTokens = allowVis ? TOKEN_HINTS : (['Б', 'ХВ', 'БХВ'] as const);

  const inputRefs = useRef(new Map<number, HTMLInputElement>());
  const [photoFor, setPhotoFor] = useState<Player | null>(null);
  const [tablePhoto, setTablePhoto] = useState(false);
  // One trump per hand: remembered with its round number, so a new round starts without one.
  const [trump, setTrump] = useState<{ round: number; suit: Suit } | null>(null);
  const roundTrump = trump?.round === roundNumber ? trump.suit : null;
  const addButtonRef = useRef<HTMLButtonElement>(null);

  // БХВ takes the round's single Б slot too.
  const isBToken = (v: string | number) => ['Б', 'БХВ'].includes(String(v).trim().toUpperCase());
  const isVisToken = (v: string | number) => String(v).toUpperCase() === 'ВІС';

  /** Moves focus to the next player with an empty score; all filled → the Add button. */
  const focusNextEmpty = (afterId: number) => {
    const order = players.map((p) => p.id);
    const start = order.indexOf(afterId);
    for (let i = 1; i < order.length; i++) {
      const id = order[(start + i) % order.length];
      if (String(scores[String(id)] ?? '').trim() === '') {
        inputRefs.current.get(id)?.focus();
        return;
      }
    }
    addButtonRef.current?.focus();
  };

  /** ± chip: iOS numeric keypad has no minus key, so negatives are entered here. */
  const toggleSign = (playerId: number) => {
    const cur = String(scores[String(playerId)] ?? '').trim();
    if (cur !== '' && !/^-?\d*$/.test(cur)) return; // tokens (Б/ХВ/ВіС) have no sign
    const next = cur.startsWith('-') ? cur.slice(1) : `-${cur}`;
    onChipClick?.('±');
    onScoreChange({ target: { value: next } } as ChangeEvent<HTMLInputElement>, playerId);
  };

  const tokenAlreadyTakenFor = (playerId: number, token: string): boolean => {
    if (isBToken(token)) {
      return Object.entries(scores).some(([id, v]) => id !== String(playerId) && isBToken(v));
    }
    if (token === 'ВІС') {
      return allowVis && Object.entries(scores).some(([id, v]) => id !== String(playerId) && isVisToken(v));
    }
    return false;
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>, playerId: number) => {
    const val = e.target.value.trim().toUpperCase();
    if ((validTokens as readonly string[]).includes(val)) {
      if (tokenAlreadyTakenFor(playerId, val)) return;
      onScoreChange({ target: { value: val } } as ChangeEvent<HTMLInputElement>, playerId);
    }
  };

  const fillToken = (playerId: number, token: string) => {
    if (tokenAlreadyTakenFor(playerId, token)) return;
    onChipClick?.(token);
    onScoreChange({ target: { value: token } } as ChangeEvent<HTMLInputElement>, playerId);
    focusNextEmpty(playerId);
  };

  return (
    <div className="liquid-glass rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-white/8 flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white font-display text-sm">
          {roundNumber}
        </div>
        <span className="text-white font-sans font-semibold">{t('round.roundLabel')}</span>
        <button
          type="button"
          onClick={() => setTablePhoto(true)}
          className="ml-auto h-8 px-3 rounded-full flex items-center gap-1.5 text-xs font-semibold border border-gold-to/40 bg-gold-from/15 text-gold-to
            hover:border-gold-to transition-all duration-150 active:scale-[0.95]"
        >
          <Camera size={15} />
          {t('photo.table.open')}
        </button>
      </div>

      {/* Player inputs */}
      <div className="p-4 space-y-4">
        {players.map((p) => {
          const val = String(scores[String(p.id)] ?? '');
          const activeToken = validTokens.find((t) => isTokenActive(val, t));

          return (
            <div key={p.id} className="space-y-2">
              {/* Player row: avatar + name + input */}
              <div className="flex items-center gap-3">
                <Avatar name={p.name} className="w-16 h-16" />
                <span className="flex-1 text-white/80 font-sans text-sm truncate">{p.name}</span>

                <button
                  type="button"
                  onClick={() => setPhotoFor(p)}
                  aria-label={t('photo.open', { name: p.name })}
                  className="shrink-0 w-10 h-10 rounded-xl grid place-items-center border border-gold-to/40 bg-gold-from/15 text-gold-to
                    hover:border-gold-to transition-all duration-150 active:scale-[0.93]"
                >
                  <Camera size={20} />
                </button>

                <div className="relative shrink-0 w-28">
                  <input
                    ref={(el) => {
                      if (el) inputRefs.current.set(p.id, el);
                      else inputRefs.current.delete(p.id);
                    }}
                    id={`score-r${roundNumber}-p${p.id}`}
                    name={`score-r${roundNumber}-p${p.id}`}
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    value={val}
                    onChange={(e) => onScoreChange(e, p.id)}
                    onBlur={(e) => handleBlur(e, p.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') focusNextEmpty(p.id);
                    }}
                    placeholder={placeholder}
                    aria-label={t('round.scoreFor', { name: p.name })}
                    className={`w-full px-3 py-2 rounded-xl text-center text-base font-semibold
                      bg-felt border transition-all duration-150
                      focus:outline-none focus:ring-2 focus:ring-gold-from/40
                      text-white
                      ${
                        activeToken
                          ? TOKEN_COLORS[activeToken]
                              .split(' ')
                              .filter((c) => c.startsWith('border'))
                              .join(' ')
                          : 'border-white/15'
                      }`}
                  />
                </div>
              </div>

              {/* Token quick-fill chips for this player */}
              <div className="flex gap-1.5 pl-11">
                <button
                  type="button"
                  onClick={() => toggleSign(p.id)}
                  aria-label={t('round.toggleSign', { name: p.name })}
                  className="h-7 px-2.5 rounded-full text-xs font-bold transition-all duration-150 active:scale-[0.93]
                    bg-white/5 border border-white/15 text-white/70 hover:border-white/30 hover:text-white"
                >
                  ±
                </button>
                {validTokens.map((token) => {
                  const chip = CHIP_STYLES[token];
                  const isActive = isTokenActive(val, token);
                  const isDisabled = tokenAlreadyTakenFor(p.id, token);
                  return (
                    <button
                      key={token}
                      type="button"
                      onClick={() => fillToken(p.id, token)}
                      disabled={isDisabled}
                      aria-label={t('round.setToken', { token: chipLabel(token), name: p.name })}
                      className="h-7 px-2.5 rounded-full text-xs font-bold transition-all duration-150 active:scale-[0.93] disabled:opacity-30 disabled:cursor-not-allowed"
                      style={{
                        background: isActive ? `radial-gradient(circle at 35% 35%, ${chip.accent}dd, ${chip.bg})` : `${chip.bg}88`,
                        color: chip.textColor,
                        border: `1px solid ${isActive ? chip.accent : `${chip.accent}55`}`,
                        boxShadow: isActive
                          ? `inset 0 1px 2px rgba(255,255,255,0.15), inset 0 -1px 3px rgba(0,0,0,0.5), 0 3px 8px rgba(0,0,0,0.6)`
                          : 'none',
                        outline: isActive ? `2px dashed ${chip.accent}50` : 'none',
                        outlineOffset: '2px',
                      }}
                    >
                      {chipLabel(token)}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add button */}
      <div className="px-4 pb-4">
        <button
          ref={addButtonRef}
          type="button"
          onClick={onAddRound}
          disabled={isAddDisabled}
          className={`w-full py-3 rounded-xl font-semibold text-base transition-all duration-150 active:scale-[0.97]
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-to/60
            ${isAddDisabled ? 'bg-white/5 text-muted cursor-not-allowed' : 'bg-primary hover:bg-primary-dark text-white shadow-lg'}`}
        >
          {isAddDisabled ? t('round.fillAll') : t('round.addRound')}
        </button>
      </div>

      {/* Portal: .liquid-glass has backdrop-filter + overflow-hidden, which would trap a fixed sheet. */}
      {photoFor &&
        createPortal(
          <PhotoScoreSheet
            player={photoFor}
            trump={roundTrump}
            onTrump={(suit) => setTrump({ round: roundNumber, suit })}
            onApply={(points) => {
              onScoreChange({ target: { value: String(points) } } as ChangeEvent<HTMLInputElement>, photoFor.id);
              setPhotoFor(null);
              focusNextEmpty(photoFor.id);
            }}
            onClose={() => setPhotoFor(null)}
          />,
          document.body
        )}
      {tablePhoto &&
        createPortal(
          <TableScoreSheet
            players={players}
            trump={roundTrump}
            onTrump={(suit) => setTrump({ round: roundNumber, suit })}
            onApply={(points) => {
              for (const [id, n] of Object.entries(points)) {
                onScoreChange({ target: { value: String(n) } } as ChangeEvent<HTMLInputElement>, Number(id));
              }
              setTablePhoto(false);
              addButtonRef.current?.focus();
            }}
            onClose={() => setTablePhoto(false)}
          />,
          document.body
        )}
    </div>
  );
};

export default RoundForm;
