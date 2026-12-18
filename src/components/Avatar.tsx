import type React from 'react';
import { stickerOf, suitOf } from '../utils/playerEasterEggs';

/** First letter of the (trimmed) name, uppercased — emoji-safe via Array.from. */
export const initialOf = (name: string, fallback = '?'): string => Array.from(name.trim())[0]?.toUpperCase() || fallback;

interface AvatarProps {
  name: string;
  fallback?: string;
  /** Size classes, e.g. 'w-18 h-18'. */
  className?: string;
  /** Holographic glare over the card — for the leader / winner only. */
  shine?: boolean;
}

/** Spread the idle sway so a row of avatars doesn't turn in lockstep. */
const swayDelay = (name: string) => `-${(Array.from(name).reduce((h, c) => h + (c.codePointAt(0) ?? 0), 0) % 45) / 10}s`;

const POP = 'translateY(-9%) scale(.88)';
const layer = (z: number, extra = '') => ({ transform: `translateZ(calc(var(--u) * ${z})) ${extra}` });

/**
 * 3D card sticker: the player's playing card (suit from `suitOf`) at the back, and a scruffy
 * hand-cut sticker popping out of it — a drawn character for known players (`stickerOf`),
 * otherwise a battered gold initial. Needs `StickerDefs` mounted once.
 */
export const Avatar: React.FC<AvatarProps> = ({ name, fallback = '?', className = 'w-16 h-16', shine = false }) => {
  const sticker = stickerOf(name);
  const label = initialOf(name, fallback);
  const suit = suitOf(name);
  const suitColor = suit === '♥' || suit === '♦' ? '#dc2626' : '#111827';

  const content = sticker ? (
    <use href={`#st-${sticker}`} />
  ) : (
    <>
      <g fontFamily="Georgia, serif" fontWeight="700" fontSize="60" textAnchor="middle" transform="rotate(4 50 60)">
        <text x="50" y="80" fill="#451a03">
          {label}
        </text>
        <text x="50" y="78.5" fill="#78350f">
          {label}
        </text>
        <text x="50" y="77" fill="#92400e">
          {label}
        </text>
        <text x="50" y="75" fill="url(#st-goldL)" stroke="#2b1d14" strokeWidth="1.4">
          {label}
        </text>
      </g>
      <use href="#st-letter-deco" />
    </>
  );

  return (
    <div className={`avatar-sticker shrink-0 ${className}`} style={{ '--d': swayDelay(name) } as React.CSSProperties} aria-hidden="true">
      <div className="avatar-persp">
        <div className="avatar-stack">
          <svg viewBox="0 0 100 100" aria-hidden="true" style={layer(-18, 'translateY(calc(var(--u) * 8))')}>
            <rect x="14" y="6" width="72" height="96" rx="9" fill="#000" filter="url(#st-shadow)" />
          </svg>
          <svg viewBox="0 0 100 100" aria-hidden="true" style={layer(-4)}>
            <rect x="14" y="4" width="72" height="96" rx="9" fill="url(#st-cardFace)" stroke="url(#st-cardRim)" strokeWidth="2.6" />
            <rect x="21" y="16" width="58" height="72" rx="5" fill="url(#st-felt)" />
            <text x="22" y="14" fontSize="11" textAnchor="middle" fill={suitColor}>
              {`${suit}︎`}
            </text>
            <text x="78" y="97" fontSize="11" textAnchor="middle" fill={suitColor} transform="rotate(180 78 93)">
              {`${suit}︎`}
            </text>
            {shine && (
              <g clipPath="url(#st-cardClip)" opacity=".55">
                <rect className="avatar-glare" x="-150" y="-40" width="400" height="180" fill="url(#st-glare)" />
              </g>
            )}
          </svg>
          <svg viewBox="0 0 100 100" aria-hidden="true" style={layer(18, POP)}>
            <g filter="url(#st-border)">{content}</g>
          </svg>
          <svg viewBox="0 0 100 100" aria-hidden="true" style={layer(30, POP)}>
            <g filter="url(#st-char)">{content}</g>
          </svg>
        </div>
      </div>
    </div>
  );
};

export default Avatar;
