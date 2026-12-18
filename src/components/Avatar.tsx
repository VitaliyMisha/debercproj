import type React from 'react';
import { stickerOf } from '../utils/playerEasterEggs';

/** First letter of the (trimmed) name, uppercased — emoji-safe via Array.from. */
export const initialOf = (name: string, fallback = '?'): string => Array.from(name.trim())[0]?.toUpperCase() || fallback;

interface AvatarProps {
  name: string;
  fallback?: string;
  /** Size classes, e.g. 'w-9 h-9'. */
  className?: string;
  /** Overrides the drawn character / initial (e.g. 👑 for a champion). */
  children?: React.ReactNode;
}

/** Spread the idle wobble so a row of avatars doesn't swing in lockstep. */
const wobbleDelay = (name: string) => `-${(Array.from(name).reduce((h, c) => h + (c.codePointAt(0) ?? 0), 0) % 32) / 10}s`;

/**
 * Scruffy hand-cut sticker: a drawn character for known players (`stickerOf`),
 * otherwise a battered gold initial. Needs `StickerDefs` mounted once.
 */
export const Avatar: React.FC<AvatarProps> = ({ name, fallback = '?', className = 'w-8 h-8', children }) => {
  const sticker = children === undefined ? stickerOf(name) : null;
  const label = children ?? initialOf(name, fallback);

  return (
    <div className={`avatar-sticker shrink-0 ${className}`} style={{ animationDelay: wobbleDelay(name) }} aria-hidden="true">
      <svg viewBox="0 0 100 100" overflow="visible" className="w-full h-full" aria-hidden="true">
        <g filter="url(#st-scruff)">
          {sticker ? (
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
          )}
        </g>
      </svg>
    </div>
  );
};

export default Avatar;
