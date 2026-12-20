---
paths:
  - "src/components/**"
  - "src/hooks/useSound.ts"
  - "src/styles/**"
  - "src/App.tsx"
  - "src/main.tsx"
---

# UI: компоненти, анімації, доступність

Для складних дизайн-рішень викликай skill `ui-ux-pro-max`.

- **Іконки**: структурні беруться ТІЛЬКИ з `lucide-react` (SVG), не emoji. Контентні emoji (👑 🏆 🔥 🃏) дозволені.
- **Motion**: JS-анімації (WAAPI, View Transitions) мусять перевіряти `prefers-reduced-motion` і мати `typeof`-guard для jsdom (`el.animate`, `document.startViewTransition`).
  CSS-анімації глушить media-query в `src/styles/index.css`.
- **Спільні примітиви, не дублюй їх**: `BottomSheet` (основа `PenaltySheet`, `ShareSheet`, `RulesSheet`), `HoldButton` (підтвердження утриманням замість confirm-шторки: «Нова гра», undo раунду), `Avatar` (`initialOf`), `LangToggleButton`.
  Шторку тримай локальним станом компонента, що її відкриває, а не в `App.tsx`.
- `Avatar` — 3D-карта-наліпка: позаду гральна карта з мастю гравця (`suitOf`), з неї вилазить пом'ята наліпка — намальований персонаж (`stickerOf`) або золота літера.
  Обидві функції живуть в `utils/playerEasterEggs.ts`. Emoji-префіксів у іменах більше немає: старі знімає `stripEggEmoji` при завантаженні (`savedGame`, `playerNames`, ключі `playerWinCounts`).
  Розміри: табло `w-24`, переможець `w-48`, решта `w-16`/`w-18`. `shine` (голографічний відблиск) — лише лідер табло, переможець, чемпіон історії.
  Шари, фільтри `st-shadow|border|char` і персонажі — у `StickerDefs` (змонтований раз у `main.tsx`); новий персонаж = група `st-<id>` там + `sticker` у списку.
  Глибина шарів у `--u` (cqw), тож масштабується з розміром аватарки. SMIL усередині глушить сам `StickerDefs`.
- **Keydown на контейнері з вкладеними кнопками** фільтруй через `e.target === e.currentTarget`, бо keydown спливає (так було з хедером `RoundHistory`).
- **Очки з фото**: 📷 у `RoundForm` → `PhotoScoreSheet` (портал у `body`, бо `.liquid-glass` має `backdrop-filter` + `overflow-hidden`). Козир спільний на роздачу (стан у `RoundForm`, скидається з `roundNumber`). «Одне фото на всіх» у хедері раунду → `TableScoreSheet` (`mode: 'table'`: купки зліва направо → гравці, зайві → «нічия», перевірка 32 карт). Запит — `utils/recognizePhoto.ts`. Математика — `utils/cardPoints.ts`, сервер — `api/recognize.ts` (Vercel Function, `GEMINI_API_KEY`/`GEMINI_MODEL`; у dev — middleware в `vite.config.ts`).
- `RoundForm`: поля `inputMode="numeric"`. iOS numpad не має мінуса, тому є чіп **±**. Enter або натискання чіпа переводить фокус на наступне порожнє поле.
- `Odometer`: колонки ключуються справа, щоб цифри прокручувались, а не перемонтовувались. Індексні ключі тут свідомі (`biome-ignore` з поясненням).
- `ScoreBoard`: ключ картки НЕ містить `deltaKey`, інакше картки перемонтовуються щораунду. Дельта має власний `key`. Реакції на раунд (ВіС-жетон, трусіння, червоний обідок) приходять з `roundEvents`.
- `useSound`: 12 звуків на Web Audio API без файлів. Тумблер `soundEnabled` живе в `App.tsx`. Вібрація при submit спрацьовує лише з вимкненим звуком, бо `roundSubmit()` вібрує сам.
- `ErrorBoundary` — класовий компонент, тому бере `i18next.t` напряму, не хук.
- Тема столу задається атрибутом `data-table` на `<html>` і CSS vars `--color-felt`/`--felt-tint` в `index.css`.
