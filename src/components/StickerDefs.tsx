import { useEffect, useRef } from 'react';

/**
 * Shared SVG defs for the 3D card-sticker avatars (`Avatar`): gradients, the layer
 * filters (shadow / hand-cut border / character), the card and the drawn characters
 * `#st-rabbit|bear|dog|dulcimer|cat|pea|coconut`.
 * Rendered once at the app root; ids must stay unique in the document.
 */
export const StickerDefs: React.FC = () => {
  const ref = useRef<SVGSVGElement>(null);

  // SMIL (ear twitch, fly, notes) ignores the CSS reduced-motion kill-switch.
  useEffect(() => {
    if (typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      ref.current?.pauseAnimations?.();
    }
  }, []);

  return (
    <svg ref={ref} aria-hidden="true" style={{ position: 'absolute', width: 0, height: 0 }}>
      <defs>
        <radialGradient id="st-fur" cx=".38" cy=".3" r=".8">
          <stop offset="0" stopColor="#fafafa" />
          <stop offset=".65" stopColor="#e2e2e2" />
          <stop offset="1" stopColor="#a3a3a3" />
        </radialGradient>
        <radialGradient id="st-ginger" cx=".38" cy=".3" r=".8">
          <stop offset="0" stopColor="#fed7aa" />
          <stop offset=".55" stopColor="#fb923c" />
          <stop offset="1" stopColor="#9a3412" />
        </radialGradient>
        <radialGradient id="st-peaFill" cx=".38" cy=".3" r=".8">
          <stop offset="0" stopColor="#d9f99d" />
          <stop offset=".55" stopColor="#84cc16" />
          <stop offset="1" stopColor="#3f6212" />
        </radialGradient>
        <linearGradient id="st-pod" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#86efac" />
          <stop offset="1" stopColor="#166534" />
        </linearGradient>
        <radialGradient id="st-coco" cx=".38" cy=".3" r=".8">
          <stop offset="0" stopColor="#a87a4f" />
          <stop offset=".6" stopColor="#6b4423" />
          <stop offset="1" stopColor="#2e1a0b" />
        </radialGradient>
        <radialGradient id="st-brown" cx=".38" cy=".3" r=".8">
          <stop offset="0" stopColor="#b9824f" />
          <stop offset=".6" stopColor="#8b5a33" />
          <stop offset="1" stopColor="#4a2c17" />
        </radialGradient>
        <radialGradient id="st-grey" cx=".38" cy=".3" r=".8">
          <stop offset="0" stopColor="#d4d4d8" />
          <stop offset=".6" stopColor="#9ca3af" />
          <stop offset="1" stopColor="#52525b" />
        </radialGradient>
        <linearGradient id="st-earD" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6b7280" />
          <stop offset="1" stopColor="#3f3f46" />
        </linearGradient>
        <linearGradient id="st-hat" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ef4444" />
          <stop offset="1" stopColor="#991b1b" />
        </linearGradient>
        <linearGradient id="st-woodTop" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e8c497" />
          <stop offset="1" stopColor="#b07a45" />
        </linearGradient>
        <linearGradient id="st-wood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a0612f" />
          <stop offset="1" stopColor="#5e3517" />
        </linearGradient>
        <linearGradient id="st-goldL" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff7d6" />
          <stop offset=".45" stopColor="#fcd34d" />
          <stop offset="1" stopColor="#d97706" />
        </linearGradient>
        <linearGradient id="st-tape" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#60a5fa" />
          <stop offset=".5" stopColor="#2563eb" />
          <stop offset="1" stopColor="#1d4ed8" />
        </linearGradient>
        <pattern id="st-plaster" width="3" height="3" patternUnits="userSpaceOnUse">
          <rect width="3" height="3" fill="#f5d0a9" />
          <circle cx="1.5" cy="1.5" r=".45" fill="#c98b5a" />
        </pattern>

        {/* 3D-наліпка з трьох шарів: тінь (st-shadow), нерівна облямівка (st-border), персонаж (st-char) */}
        <filter id="st-border" x="-35%" y="-35%" width="170%" height="170%">
          <feMorphology in="SourceAlpha" operator="dilate" radius="4" result="d" />
          <feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="3" result="n" />
          <feDisplacementMap in="d" in2="n" scale="7" xChannelSelector="R" yChannelSelector="G" result="dd" />
          <feFlood floodColor="#fffaf0" />
          <feComposite in2="dd" operator="in" />
        </filter>
        <filter id="st-shadow" x="-35%" y="-35%" width="170%" height="170%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="4" />
          <feComponentTransfer>
            <feFuncA type="linear" slope=".55" />
          </feComponentTransfer>
        </filter>
        <filter id="st-char" x="-35%" y="-35%" width="170%" height="170%">
          <feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="1" seed="7" result="n2" />
          <feDisplacementMap in="SourceGraphic" in2="n2" scale="2.4" xChannelSelector="R" yChannelSelector="G" result="wob" />
          <feGaussianBlur in="SourceAlpha" stdDeviation="1.4" result="ib" />
          <feOffset in="ib" dx="1" dy="2.5" result="io" />
          <feFlood floodColor="#000" floodOpacity=".3" />
          <feComposite in2="io" operator="in" result="cast" />
          <feMerge>
            <feMergeNode in="cast" />
            <feMergeNode in="wob" />
          </feMerge>
        </filter>

        {/* гральна карта позаду персонажа + голографічний відблиск лідера */}
        <linearGradient id="st-cardFace" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fffdf5" />
          <stop offset="1" stopColor="#e6dcc0" />
        </linearGradient>
        <linearGradient id="st-cardRim" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff3c4" />
          <stop offset=".3" stopColor="#fcd34d" />
          <stop offset=".6" stopColor="#b45309" />
          <stop offset=".85" stopColor="#fde68a" />
          <stop offset="1" stopColor="#92400e" />
        </linearGradient>
        <radialGradient id="st-felt" cx=".5" cy=".35" r=".8">
          <stop offset="0" stopColor="#1f6b35" />
          <stop offset="1" stopColor="#0b2e17" />
        </radialGradient>
        <linearGradient id="st-glare" x1="0" y1="0" x2="1" y2=".35">
          <stop offset=".34" stopColor="#fff" stopOpacity="0" />
          <stop offset=".42" stopColor="#f9a8d4" stopOpacity=".55" />
          <stop offset=".47" stopColor="#fde68a" stopOpacity=".7" />
          <stop offset=".5" stopColor="#fff" stopOpacity=".95" />
          <stop offset=".53" stopColor="#a7f3d0" stopOpacity=".7" />
          <stop offset=".58" stopColor="#93c5fd" stopOpacity=".55" />
          <stop offset=".66" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <clipPath id="st-cardClip">
          <rect x="14" y="4" width="72" height="96" rx="9" />
        </clipPath>

        {/* ЗАЄЦЬ: одне вухо надірване, друге зламане й заклеєне пластирем, невиспаний, з колоском */}
        <g id="st-rabbit" stroke="#2b1d14" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
          <path d="M36 50 C29 34 27 17 31 8 L34.5 13 L36.5 7 C42 14 43 32 44 49Z" fill="url(#st-fur)" />
          <path d="M37 45 C34 34 33.5 22 35 16 C38 24 39.5 34 40.5 45Z" fill="#f9a8d4" stroke="none" />
          <g>
            <path d="M57 49 C59 37 61 28 65 22 C73 22 80 29 85 39 C81 42 73 35 69 31 C67 38 66 44 66 49Z" fill="url(#st-fur)" />
            <rect x="66" y="24" width="12" height="5" rx="1.5" fill="url(#st-plaster)" strokeWidth="1" transform="rotate(28 72 26.5)" />
            <animateTransform
              attributeName="transform"
              type="rotate"
              values="0 62 48; 0 62 48; -9 62 48; 3 62 48; 0 62 48"
              keyTimes="0;.7;.8;.9;1"
              dur="3.4s"
              repeatCount="indefinite"
            />
          </g>
          <ellipse cx="50" cy="67" rx="27" ry="24" fill="url(#st-fur)" />
          <path d="M38 45 l3 -5 l2.5 4 l3 -6 l2.5 5 l3 -4 l2 5" fill="none" strokeWidth="1.5" />
          <circle cx="40" cy="63" r="5.2" fill="#fff" />
          <circle cx="41.2" cy="64.2" r="2.1" fill="#111" stroke="none" />
          <path d="M34.8 63 A5.2 5.2 0 0 1 45.2 63Z" fill="#d4d4d8" />
          <circle cx="60.5" cy="62" r="6.3" fill="#fff" />
          <circle cx="62.8" cy="63" r="2.6" fill="#111" stroke="none" />
          <path d="M35.5 69.5 Q40 72 44.5 69.5 M55 69.5 Q60.5 72.5 66 69.5" fill="none" stroke="#a78bfa" strokeWidth="1.2" />
          <path d="M47 70.5 Q50 68.5 53 70.5 Q50 73.5 47 70.5Z" fill="#ec4899" strokeWidth="1" />
          <path d="M43 76 Q50 80.5 59 74" fill="none" />
          <rect x="47" y="77.2" width="3.6" height="5" rx=".6" fill="#fff" strokeWidth="1" />
          <rect x="50.8" y="77.6" width="3.6" height="3.2" rx=".6" fill="#fff" strokeWidth="1" />
          <g fill="#71717a" stroke="none">
            <circle cx="40" cy="78" r=".7" />
            <circle cx="43" cy="81" r=".7" />
            <circle cx="38" cy="81.5" r=".7" />
            <circle cx="57" cy="80" r=".7" />
            <circle cx="61" cy="78" r=".7" />
            <circle cx="60" cy="82" r=".7" />
          </g>
          <path d="M58 75 L77 68" fill="none" stroke="#ca8a04" strokeWidth="1.6" />
          <path d="M74 69 l3 -4 M75.5 68.5 l4 -1.5 M73 70 l2 -5" fill="none" stroke="#eab308" strokeWidth="1.2" />
        </g>

        {/* КІШ: ведмідь у шапці-«петушку» з діркою, пластир на носі, без зуба, щурить око */}
        <g id="st-bear" stroke="#2b1d14" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
          <circle cx="25" cy="40" r="10" fill="url(#st-brown)" />
          <circle cx="25" cy="41" r="5" fill="#d9a777" stroke="none" />
          <circle cx="75" cy="40" r="10" fill="url(#st-brown)" />
          <path d="M71 37 l4 4 M75 37 l-4 4 M75 40 l4 4 M79 40 l-4 4" fill="none" strokeWidth="1" />
          <circle cx="50" cy="61" r="28" fill="url(#st-brown)" />
          <g transform="rotate(-9 50 40)">
            <path d="M23 45 C24 22 76 22 77 45Z" fill="url(#st-hat)" />
            <path d="M32 31 Q50 27 68 31 M27 38 Q50 34 73 38" fill="none" stroke="#fecaca" strokeWidth="2.2" opacity=".85" />
            <ellipse cx="62" cy="34" rx="3.2" ry="2.4" fill="#3b0f0f" strokeWidth="1" />
            <path d="M63 36 q2 4 -1 7" fill="none" stroke="#ef4444" strokeWidth="1" />
            <rect x="21" y="41" width="58" height="9" rx="4" fill="#b91c1c" />
            <path
              d="M27 42 v7 M33 42 v7 M39 42 v7 M45 42 v7 M51 42 v7 M57 42 v7 M63 42 v7 M69 42 v7 M75 42 v6"
              stroke="#7f1d1d"
              strokeWidth="1.1"
            />
            <g>
              <path
                d="M50 14 l2.5 2.5 l3 -1 l0 3.5 l3 2 l-3 2 l1 3.5 l-3.5 -.5 l-2.5 2.5 l-2.5 -2.5 l-3.5 .5 l1 -3.5 l-3 -2 l3 -2 l0 -3.5 l3 1Z"
                fill="#fff"
                strokeWidth="1.3"
              />
              <animateTransform
                attributeName="transform"
                type="translate"
                values="0 0; 0 -2.5; 0 0; 0 -1; 0 0"
                dur="1.6s"
                repeatCount="indefinite"
              />
            </g>
          </g>
          <ellipse cx="50" cy="73" rx="14" ry="10" fill="#e3bd92" />
          <circle cx="39" cy="58" r="3.4" fill="#111" stroke="none" />
          <circle cx="40" cy="57" r="1.1" fill="#fff" stroke="none" />
          <path d="M34 52 Q39 48.5 44 51" fill="none" strokeWidth="1.6" />
          <path d="M56 58 Q61 55.5 66 58" fill="none" strokeWidth="2" />
          <path d="M56 54 L66 55" fill="none" strokeWidth="1.6" />
          <ellipse cx="50" cy="67.5" rx="5.6" ry="4" fill="#1f1209" />
          <rect x="43" y="65.5" width="14" height="4.6" rx="1.4" fill="url(#st-plaster)" strokeWidth="1" transform="rotate(-24 50 67.8)" />
          <path d="M42 77 Q50 82 59 76" fill="none" />
          <rect x="46.5" y="78.3" width="3.3" height="3.4" rx=".5" fill="#fffbeb" strokeWidth="1" />
          <g fill="#3b2414" stroke="none">
            <circle cx="40" cy="74" r=".7" />
            <circle cx="42" cy="78" r=".7" />
            <circle cx="58" cy="73" r=".7" />
            <circle cx="61" cy="76" r=".7" />
            <circle cx="56" cy="80" r=".7" />
            <circle cx="45" cy="82" r=".7" />
          </g>
        </g>

        {/* СІРКО: кудлатий, одне вухо стирчить і надірване, язик набік, мотузка з кришечкою, над ним муха */}
        <g id="st-dog" stroke="#2b1d14" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
          <path d="M27 42 Q12 50 16 73 Q22 77 29 67 Q31 54 34 45Z" fill="url(#st-earD)" />
          <path d="M65 40 L78 18 L82 27 L78.5 28.5 L83 33 L74 46Z" fill="url(#st-earD)" />
          <circle cx="50" cy="59" r="27" fill="url(#st-grey)" />
          <path d="M31 43 L34 31 L39 39 L44 27 L50 37 L55 26 L60 37 L66 30 L69 42" fill="url(#st-grey)" />
          <ellipse cx="62" cy="54" rx="9" ry="8" fill="#52525b" stroke="none" opacity=".75" />
          <circle cx="40" cy="55" r="4.6" fill="#fff" />
          <circle cx="40.5" cy="53" r="2" fill="#111" stroke="none" />
          <circle cx="61" cy="54" r="5.6" fill="#fff" />
          <circle cx="58.6" cy="55" r="2.4" fill="#111" stroke="none" />
          <path d="M35 61 Q40 63.5 45 61 M55.5 61.5 Q61 64 66.5 61.5" fill="none" stroke="#7c3aed" strokeWidth="1.1" opacity=".7" />
          <ellipse cx="50" cy="70" rx="14" ry="10" fill="#f4f4f5" />
          <ellipse cx="49" cy="64.5" rx="5.6" ry="4" fill="#111" />
          <path d="M44 74 Q50 77 57 73" fill="none" />
          <path d="M56 73.5 Q60 84 66 82 Q69 78 63 72.5Z" fill="#f472b6" strokeWidth="1.3" />
          <path d="M61 76 L64 80" fill="none" stroke="#be185d" strokeWidth="1" />
          <path d="M28 80 Q50 92 72 80" fill="none" stroke="#a16207" strokeWidth="3.2" strokeDasharray="2.4 1.2" />
          <g transform="translate(50 89)">
            <circle r="5" fill="#9ca3af" strokeDasharray="1.4 1" />
            <circle r="3" fill="#dc2626" stroke="none" />
          </g>
          <g stroke="none">
            <g>
              <ellipse cx="0" cy="0" rx="2.4" ry="1.8" fill="#111" />
              <ellipse cx="-1" cy="-2.2" rx="1.8" ry="1.2" fill="#e0f2fe" opacity=".85" />
              <ellipse cx="1.4" cy="-2.2" rx="1.8" ry="1.2" fill="#e0f2fe" opacity=".85" />
              <animateMotion dur="2.6s" repeatCount="indefinite" path="M86 24 C92 14 76 8 72 16 C68 24 80 32 86 24Z" />
            </g>
          </g>
        </g>

        {/* БАЯ: рудий дворовий кіт — надірване вухо з сережкою, шрам зі швами, одне око сонне, язик назовні, в зубах риб'ячий скелет */}
        <g id="st-cat" stroke="#2b1d14" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
          <path d="M27 48 L22 15 L30 21 L33 17 L36 23 L44 36Z" fill="url(#st-ginger)" />
          <path d="M28 40 L26 24 L36 33Z" fill="#fda4af" stroke="none" />
          <path d="M57 36 L76 13 L77 47Z" fill="url(#st-ginger)" />
          <path d="M64 35 L74 22 L74 41Z" fill="#fda4af" stroke="none" />
          <circle cx="74.5" cy="45" r="3.2" fill="none" stroke="#fcd34d" strokeWidth="1.6" />
          <ellipse cx="50" cy="62" rx="31" ry="26" fill="url(#st-ginger)" />
          <path
            d="M44 38 l2 8 M50 37 v9 M56 38 l-2 8 M22 60 l7 2 M21 67 l7 0 M78 60 l-7 2 M79 67 l-7 0"
            fill="none"
            stroke="#9a3412"
            strokeWidth="2.2"
          />
          <ellipse cx="50" cy="73" rx="15" ry="10" fill="#fff7ed" />
          <path d="M33 58 Q39 54 45 58 Q39 61 33 58Z" fill="#fff" />
          <path d="M33 58 Q39 55.5 45 58" fill="none" strokeWidth="2.4" />
          <circle cx="39.5" cy="59" r="1.3" fill="#111" stroke="none" />
          <path d="M36 49 L42 67 M36.5 54 l3 -1 M38 58.5 l3 -1 M39.5 63 l3 -1" fill="none" stroke="#7f1d1d" strokeWidth="1.1" />
          <ellipse cx="61" cy="57" rx="7" ry="7.5" fill="#bef264" />
          <ellipse cx="61" cy="57" rx="1.7" ry="5.6" fill="#111" stroke="none" />
          <circle cx="63" cy="54.5" r="1.3" fill="#fff" stroke="none" />
          <path d="M46.5 67 L53.5 67 L50 71Z" fill="#f472b6" strokeWidth="1.2" />
          <path d="M50 71 v3 M44 75 Q47 78 50 74 Q53 78 56 75" fill="none" strokeWidth="1.5" />
          <path d="M48 76.5 Q50 82 52.5 76.8Z" fill="#fb7185" strokeWidth="1" />
          <path d="M35 71 L19 69 M35 74 L20 76 M36 77 L27 81 L23 87 M65 71 L82 68 M65 74 L81 76" fill="none" strokeWidth=".9" />
          <g>
            <path d="M57 76 L80 83" fill="none" strokeWidth="1.4" />
            <path d="M62 75 l-1 4.5 M66 76.2 l-1 4.6 M70 77.4 l-1 4.6 M74 78.6 l-1 4.4" fill="none" strokeWidth="1.1" />
            <path d="M58 76.5 L53 72 L54 79Z" fill="#e5e7eb" strokeWidth="1.1" />
            <path d="M78 82 Q82 76 89 80 Q87 87 79 86Z" fill="#e5e7eb" strokeWidth="1.2" />
            <path d="M83.5 79.5 l2 2 M85.5 79.5 l-2 2" fill="none" strokeWidth=".9" />
            <animateTransform
              attributeName="transform"
              type="rotate"
              values="0 56 76; 0 56 76; 7 56 76; -4 56 76; 0 56 76"
              keyTimes="0;.6;.72;.86;1"
              dur="2.8s"
              repeatCount="indefinite"
            />
          </g>
        </g>

        {/* ГОРОХ: горошина з паростком-чубом (листок погризений), в розкритому стручку з двома пом'ятими сусідами, мішки під очима, без зуба */}
        <g id="st-pea" stroke="#2b1d14" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
          <path d="M10 74 Q50 98 90 74 Q86 90 50 92 Q14 90 10 74Z" fill="url(#st-pod)" />
          <circle cx="21" cy="79" r="8" fill="url(#st-peaFill)" />
          <path d="M17 77 l3 2 M20 76 l-1 4" fill="none" strokeWidth="1" />
          <ellipse cx="80" cy="80" rx="9" ry="6.5" fill="url(#st-peaFill)" />
          <path d="M76 80 q4 -2 8 0" fill="none" strokeWidth="1" />
          <g>
            <path d="M50 35 C49 26 54 20 50 14 C47 9 41 13 44 17" fill="none" stroke="#3f6212" strokeWidth="2.2" />
            <path d="M51 25 C58 17 69 18 72 22 C66 29 57 30 51 25Z" fill="#4ade80" strokeWidth="1.4" />
            <path d="M66 20.5 a2.2 2.2 0 0 0 2.5 3.2 a2.2 2.2 0 0 0 2.5 -1" fill="#14532d" stroke="none" />
            <path d="M53 25 Q61 23 69 22" fill="none" stroke="#166534" strokeWidth="1" />
            <animateTransform
              attributeName="transform"
              type="rotate"
              values="0 50 36; 0 50 36; -8 50 36; 5 50 36; 0 50 36"
              keyTimes="0;.6;.72;.86;1"
              dur="3s"
              repeatCount="indefinite"
            />
          </g>
          <circle cx="50" cy="60" r="26" fill="url(#st-peaFill)" />
          <path d="M33 48 q3 -2 6 0 M58 46 q4 -3 8 -1" fill="none" stroke="#3f6212" strokeWidth="1.4" />
          <circle cx="40" cy="57" r="5.6" fill="#fff" />
          <circle cx="41.5" cy="58" r="2.3" fill="#111" stroke="none" />
          <circle cx="61" cy="56" r="4.4" fill="#fff" />
          <circle cx="60" cy="57.5" r="1.8" fill="#111" stroke="none" />
          <path d="M55.6 55 L66 53.5" fill="none" strokeWidth="1.8" />
          <path d="M34.5 64 Q40 67 45.5 64 M56 63 Q61 65.5 66 63" fill="none" stroke="#7c3aed" strokeWidth="1.1" opacity=".7" />
          <path d="M40 71 Q50 78 61 70" fill="#3f1d0b" strokeWidth="1.5" />
          <rect x="44" y="71.2" width="3.4" height="3.4" rx=".5" fill="#fffbeb" strokeWidth="1" />
          <rect x="52" y="71.8" width="3.4" height="3.6" rx=".5" fill="#fffbeb" strokeWidth="1" />
          <rect x="62" y="64" width="11" height="4.5" rx="1.3" fill="url(#st-plaster)" strokeWidth="1" transform="rotate(32 67.5 66.2)" />
          <g fill="#3f6212" stroke="none">
            <circle cx="38" cy="73" r=".7" />
            <circle cx="35" cy="70" r=".7" />
            <circle cx="64" cy="73" r=".7" />
          </g>
        </g>

        {/* ОСЯ: розрізаний кокос-волоцюга — кудлата шкаралупа з тріщиною на пластирі, біла м'якоть надкушена, з молока стирчить трубочка з обдертою парасолькою */}
        <g id="st-coconut" stroke="#2b1d14" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
          <circle cx="50" cy="61" r="28" fill="url(#st-coco)" />
          <path
            d="M26 46 l-5 -3 M30 40 l-3 -5 M37 35 l-1 -6 M45 33 l1 -6 M74 46 l5 -3 M78 54 l6 -1 M23 55 l-6 0 M24 70 l-5 3 M77 70 l5 3 M40 87 l-2 5 M60 87 l2 5"
            fill="none"
            stroke="#4a2c17"
            strokeWidth="1.4"
          />
          <path
            d="M50 38 C63 38 73 47 73 60 C73 64 71 66 72.5 69 C70 71 68.5 70.5 67.5 73 C65 75.5 66 77 63.5 78.5 C59 82 55 84 50 84 C37 84 27 74 27 61 C27 48 37 38 50 38Z"
            fill="#fffaf0"
          />
          <path d="M31 52 Q35 44 43 41" fill="none" stroke="#fff" strokeWidth="2.2" opacity=".9" />
          <path d="M40 80 Q50 83 60 79.5 M33 72 Q36 77 41 79.5" fill="none" stroke="#e7dcc3" strokeWidth="1.2" />
          <ellipse cx="58" cy="44" rx="7" ry="3.6" fill="#efe4c8" strokeWidth="1.2" />
          <path d="M53.5 43.5 Q57 42 60 43" fill="none" stroke="#fff" strokeWidth="1" />
          <ellipse cx="40" cy="57" rx="5" ry="5.5" fill="#fff" />
          <circle cx="41" cy="58" r="2.2" fill="#111" stroke="none" />
          <path d="M34.5 53 Q40 49.5 45.5 53.5" fill="none" strokeWidth="1.8" />
          <path d="M54 57 Q60 54.5 66 57 Q60 59 54 57Z" fill="#fff" />
          <path d="M54 57 Q60 54.5 66 57" fill="none" strokeWidth="2.2" />
          <circle cx="60" cy="57.3" r="1.2" fill="#111" stroke="none" />
          <path d="M35 63.5 Q40 66 45 63.5" fill="none" stroke="#a78bfa" strokeWidth="1.1" opacity=".7" />
          <ellipse cx="50" cy="65" rx="2.8" ry="2.1" fill="#6b4423" strokeWidth="1.2" />
          <path d="M41 72 Q46 69.5 51 72 Q56 74.5 60 71" fill="none" strokeWidth="1.6" />
          <path d="M45 72.2 l1 3 l1.5 -2.7" fill="#fff" strokeWidth="1" />
          <g fill="#8b6f4e" stroke="none">
            <circle cx="44" cy="77" r=".7" />
            <circle cx="50" cy="78" r=".7" />
            <circle cx="55" cy="76.5" r=".7" />
          </g>
          <path d="M22.5 54 L27 57 L23.5 60 L27.5 63" fill="none" stroke="#1c0f05" strokeWidth="1.4" />
          <rect x="18" y="55" width="12" height="4.6" rx="1.3" fill="url(#st-plaster)" strokeWidth="1" transform="rotate(70 24 57.3)" />
          <g>
            <path d="M58 44 L70 12" fill="none" stroke="#ec4899" strokeWidth="3" />
            <path d="M58 44 L70 12" fill="none" stroke="#fdf2f8" strokeWidth="1" strokeDasharray="2 2.5" />
            <path d="M54 16 Q70 -4 90 13 L85 15 L82 11 L78 16 L73 12 L68 17 L63 13 L59 17Z" fill="#facc15" strokeWidth="1.4" />
            <path d="M71 3 L70.5 13 M62 8 L64 15 M80 6 L79 14" fill="none" stroke="#ca8a04" strokeWidth="1" />
            <path d="M82 11 L86 7" fill="none" stroke="#2b1d14" strokeWidth="1" />
            <animateTransform
              attributeName="transform"
              type="rotate"
              values="0 58 44; 4 58 44; -3 58 44; 0 58 44"
              dur="2.4s"
              repeatCount="indefinite"
            />
          </g>
        </g>

        {/* ЦИМБАЛ: вуличний музикант — поламані цимбали на ізоленті, луснута струна, капелюх з монетками */}
        <g id="st-dulcimer" stroke="#2b1d14" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
          <g transform="rotate(-5 50 60)">
            <path d="M21 46 L79 46 L89 66 L11 66Z" fill="url(#st-woodTop)" />
            <path d="M11 66 L89 66 L89 72 L11 72Z" fill="url(#st-wood)" />
            <g stroke="#fef3c7" strokeWidth=".9">
              <line x1="20" y1="49.5" x2="80" y2="49.5" />
              <line x1="18" y1="53.5" x2="82" y2="53.5" />
              <line x1="16" y1="57.5" x2="66" y2="57.5" />
              <line x1="14" y1="61.5" x2="86" y2="61.5" />
            </g>
            <path d="M66 57.5 q6 -2 5 -7 q-1 -4 -5 -2 q-3 2 1 4" fill="none" stroke="#fef3c7" strokeWidth=".9" />
            <circle cx="48" cy="58" r="4" fill="#3b1e0b" />
            <path d="M30 47 l3 6 l-2 4 l3 5" fill="none" stroke="#5e3517" strokeWidth="1.2" />
            <rect x="70" y="58" width="20" height="7" fill="url(#st-tape)" strokeWidth="1" transform="rotate(-38 80 61.5)" />
            <rect x="70" y="58" width="20" height="2" fill="#bfdbfe" stroke="none" opacity=".6" transform="rotate(-38 80 61.5)" />
          </g>
          <line x1="31" y1="22" x2="41" y2="47" stroke="#78350f" strokeWidth="3" />
          <ellipse cx="42" cy="48" rx="4.2" ry="2.5" fill="#fcd34d" transform="rotate(-20 42 48)" />
          <polyline points="72,20 66,32 63,44" fill="none" stroke="#78350f" strokeWidth="3" />
          <rect x="63.5" y="27" width="6" height="5" fill="url(#st-tape)" strokeWidth="1" transform="rotate(25 66.5 29.5)" />
          <ellipse cx="62" cy="46" rx="4.2" ry="2.5" fill="#fcd34d" transform="rotate(25 62 46)" />
          <path d="M33 86 Q31 72 50 72 Q69 72 67 86Z" fill="#8b6f4e" />
          <path d="M33.5 82 Q50 79 66.5 82 L66.8 85 Q50 82 33.2 85Z" fill="#b91c1c" strokeWidth="1" />
          <path d="M58 74 l3 4 l-2 2" fill="none" strokeWidth="1" />
          <ellipse cx="50" cy="87" rx="25" ry="5.5" fill="#6b5137" />

          <g strokeWidth="1" transform="translate(0 6)">
            <ellipse cx="45" cy="84" rx="3" ry="1.4" fill="#fcd34d" />
            <ellipse cx="53" cy="83.5" rx="3" ry="1.4" fill="#d4d4d8" />
            <ellipse cx="49" cy="82.5" rx="3" ry="1.4" fill="#fbbf24" />
          </g>
          <g stroke="none" fill="#fef3c7" fontFamily="serif" fontSize="13">
            <text x="76" y="30">
              ♪<animateTransform attributeName="transform" type="translate" values="0 4; 2 -6; 0 4" dur="2.4s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0;1;0" dur="2.4s" repeatCount="indefinite" />
            </text>
            <text x="16" y="34" fontSize="11">
              ♫
              <animateTransform
                attributeName="transform"
                type="translate"
                values="0 4; -2 -6; 0 4"
                dur="2.4s"
                begin="-1.2s"
                repeatCount="indefinite"
              />
              <animate attributeName="opacity" values="0;1;0" dur="2.4s" begin="-1.2s" repeatCount="indefinite" />
            </text>
          </g>
        </g>

        {/* АНДРІЙ: звичайна літера, але вже побита життям — тріщина, ізолента, пластир */}
        <g id="st-letter-deco">
          <path d="M50 30 l-3 8 l4 5 l-4 7" fill="none" stroke="#451a03" strokeWidth="1.5" strokeLinecap="round" />
          <g>
            <rect
              x="56"
              y="60"
              width="18"
              height="7"
              fill="url(#st-tape)"
              stroke="#2b1d14"
              strokeWidth="1"
              transform="rotate(-20 65 63.5)"
            />
            <path d="M73 58 q5 -2 6 3" fill="none" stroke="#1d4ed8" strokeWidth="3" strokeLinecap="round">
              <animateTransform
                attributeName="transform"
                type="rotate"
                values="0 73 59; -18 73 59; 0 73 59"
                dur="1.4s"
                repeatCount="indefinite"
              />
            </path>
          </g>
          <rect
            x="27"
            y="62"
            width="14"
            height="5"
            rx="1.5"
            fill="url(#st-plaster)"
            stroke="#2b1d14"
            strokeWidth="1"
            transform="rotate(35 34 64.5)"
          />
        </g>
      </defs>
    </svg>
  );
};

export default StickerDefs;
