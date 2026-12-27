# Rock Paper Scissors — Product & Implementation Plan

## 1. Goal

A polished, responsive Rock Paper Scissors game built with the existing stack:

- **Next.js 16** App Router (single-page client experience, `src/app/page.tsx`)
- **TypeScript** strict
- **Tailwind CSS v4** via `@tailwindcss/turbopack`
- **HeroUI v3** (`@heroui/react` + `@heroui/styles`) — no provider wrapper, compound components

Two required modes:

1. **Play vs Computer**
2. **Play with Friend** (same-device pass-and-play, choices hidden until both players pick)

Visual target: modern, playful "arcade" feel — bold typography, layered gradients/glass panels, expressive gesture cards, snappy micro-interactions, dark-first with light mode support. Fully responsive from 320px phones to wide desktops.

---

## 2. Feature Set

### Core (must have)

- **Mode selection screen**: VS Computer / VS Friend, clean landing with game title and quick rules hint.
- **Rock / Paper / Scissors choice picker**: large touch-friendly cards with icon + label + color accent.
- **VS Computer**
  - Randomized CPU move with a short tension/reveal moment ("Rock… Paper… Scissors…").
  - Result: win / lose / draw with clear animation and feedback.
- **VS Friend (pass-and-play)**
  - Player 1 selects a move → privacy handoff screen ("Pass device to Player 2").
  - Player 2 selects → reveal both moves and result.
  - Player names editable (default "Player 1" / "Player 2").
- **Match format**: best-of-N series (default: first to 3 wins; option for single round / best of 5). Draws replay the round and don't add to score.
- **Live scoreboard**: both sides' score, current round number, series target.
- **Round reveal**: animated head-to-head display of both hands + result banner (You Win / CPU Wins / Draw / P1 Wins etc.).
- **Match end screen**: winner celebration, final score, rematch button, change mode button.
- **Responsive layout**: mobile-first stacking; tablet/desktop expands into a balanced board; safe-area padding; touch targets ≥ 44px.
- **Dark / light / system theme toggle**, persisted locally.
- **Settings**: sound toggle, theme, match length, CPU difficulty.
- **Accessibility**: keyboard controls (`1/2/3` or `R/P/S`), visible focus states, `aria-live` result announcements, not color-only feedback, respects `prefers-reduced-motion`.

### Suggested extras (recommended, tap-to-confirm)

- **CPU difficulty levels**
  - Easy: pure random.
  - Medium: avoids repeating the same move 3x / slight anti-pattern weighting.
  - Hard: tracks player's last moves via a small Markov-style frequency table and counters the most likely next move, with randomness so it isn't unbeatable.
- **Round history strip**: last N rounds with both picks and outcome icons.
- **Persistent all-time stats** (localStorage): matches won, rounds W/L/D, best win streak, current streak, favorite move.
- **Win-streak indicator** + "On fire" badge after 3 straight round wins.
- **Sound effects** (optional, generated via Web Audio API — no asset files needed): pick, countdown tick, win, lose, draw; muted by default or toggleable (autoplay-safe, starts after first user gesture).
- **Share result**: "Copy result" button on match end (e.g., `🪨 Rock Paper Scissors — You beat CPU 3–2 🔥`).
- **Confetti/burst celebration** on match win (lightweight CSS/canvas, disabled with reduced motion).
- **Quick rules popover/modal** explaining rules and controls.
- **Keyboard shortcut hints** using HeroUI `Kbd`.
- **"Reset stats"** action in settings with `AlertDialog` confirmation.

### Future ideas (out of v1 scope)

- Online multiplayer (needs backend/websockets — explicitly excluded for now).
- Tournament bracket / local leaderboard across named players.
- Daily challenge with seeded RNG.
- PWA offline install.
- Achievements system.

---

## 3. UX Flow

### VS Computer
`Mode Select → Match Setup (difficulty, rounds) → Playing: pick move → Brief countdown/reveal → Round result + updated score → Next round … → Match End (rematch / change mode)`

### VS Friend (same device)
`Mode Select → Player names + match length → P1 picks (UI indicates only P1's turn) → Handoff overlay ("Pass to Player 2" + Continue) → P2 picks (P1 choice stays hidden) → Reveal both → Round result → Next round … → Match End`

Important: never render P1's pending move during P2's turn (not even in DOM/aria-live), so peeking is impossible.

### Round states (state machine)

```
mode-select → setup → choosing → (handoff → choosing) → revealing → round-result → choosing | match-over
```

- `useReducer` with a pure reducer; phase transitions driven by explicit actions (`SELECT_MOVE`, `HANDOFF_ACK`, `REVEAL_DONE`, `NEXT_ROUND`, `REMATCH`, `RESET`).
- Timers (CPU think delay, reveal delay) handled in effects with cleanup; timers skippable/instant with reduced motion.
- Draws in a round: replay the round without incrementing wins, still counts toward history.

---

## 4. Visual & Interaction Direction

- **Theme**: dark-first deep indigo/slate canvas with soft aurora/violet glow gradients, glassy cards with subtle borders, per-gesture accents (Rock = amber/orange, Paper = cyan/blue, Scissors = rose/magenta), semantic win/lose/draw colors on top.
- **HeroUI v3 usage**: `Button`, `Card` compound parts, `ToggleButtonGroup` (mode/difficulty), `RadioGroup` or `Select` (rounds), `Switch` (sound), `Modal`/`AlertDialog` (rules/reset), `Chip`/`Badge` (scores/streaks), `Tooltip`, `Kbd`, `Separator`, `ProgressBar` (match progress), `Tabs` (optional stats/rules panel). No `HeroUIProvider`, no framer-motion, no `@heroui/theme`.
- **Gestures**: custom inline SVG icons (consistent across OS; emoji rendering varies by platform).
- **Motion**: springy card hover/press, slight scale/shake on reveal, countdown pulse, score bump. Keep durations short (150–350ms); all animation guarded by reduced-motion.
- **Typography**: Geist Sans / Geist Mono already wired via `next/font` variables in `layout.tsx`.
- **Layout**:
  - Mobile: single column, compact header, choice cards in a 3-column row near bottom for thumb reach, scoreboard pinned/compact at top.
  - Tablet/desktop: centered max-width shell (~1024px), two-column scoreboard with center arena, fuller spacing.

---

## 5. Architecture

```
src/
  app/
    layout.tsx            # root shell, fonts, metadata (update title/description)
    page.tsx              # renders <GameShell />
    globals.css           # tailwind + @heroui/styles imports + theme tokens/keyframes
  components/
    game/
      GameShell.tsx       # top-level client component: mode/phase routing, layout chrome
      ModeSelect.tsx      # landing: mode cards + start
      MatchSetup.tsx      # names, difficulty, rounds (or fold into modals/panels)
      Scoreboard.tsx      # scores, target, round counter, streak
      GameArena.tsx       # turn state, countdown, reveal area
      ChoicePicker.tsx    # R/P/S cards + keyboard handling
      HandoffScreen.tsx   # friend-mode privacy overlay
      RoundReveal.tsx     # head-to-head reveal + result banner
      MatchResult.tsx     # final summary, rematch/change mode, share
      RoundHistory.tsx    # recent rounds strip
      SettingsDrawer.tsx  # theme, sound, difficulty, rounds, reset stats
      ThemeToggle.tsx
      StatsPanel.tsx
    ui/                   # small shared presentational bits (GestureIcon, Logo, etc.)
  lib/
    rps.ts                # types, MOVES, beats(), getRoundWinner(), cpuChooseMove()
    rps.test.ts           # optional (see Testing)
    gameReducer.ts        # GameState, GameAction, reducer, initial state
    stats.ts              # localStorage persistence schema + read/write/merge
    format.ts / copy.ts   # share text helpers, labels
  hooks/
    useGame.ts            # wraps useReducer + timers/phase side effects
    useLocalStorage.ts    # hydration-safe localStorage hook
    useSound.ts           # Web Audio effects, honors mute + user gesture
    usePrefersReducedMotion.ts
```

Key notes:

- Interactive components are `"use client"`. Keep `page.tsx`/`layout.tsx` server components wrapping client components.
- Game logic and reducer are pure TS with zero React/DOM imports → easy to test and reason about.
- Persist only durable data (theme, sound, stats, last-used settings) under a versioned localStorage key; game session state stays in memory.
- TS: strict mode; no `any`; discriminated unions for phases/actions; derive values (`isMatchOver`, `target`) with helpers rather than duplicating state.
- Existing config constraints: HeroUI CSS import order (`tailwindcss` then `@heroui/styles`), `cacheComponents`/`partialPrefetching`/`reactCompiler` enabled, route types need `npx next typegen` before `tsc --noEmit`.

---

## 6. Data Model (draft)

```ts
type Move = "rock" | "paper" | "scissors";
type Outcome = "win" | "lose" | "draw"; // from a given player's perspective
type Mode = "cpu" | "friend";
type Difficulty = "easy" | "medium" | "hard";
type BestOf = 1 | 3 | 5; // or "firstTo": 1 | 3 | 5 wins

interface RoundRecord {
  round: number;
  p1: Move;
  p2: Move;
  outcomeForP1: Outcome;
}

interface Stats {
  matchesPlayed: number;
  cpuWins: number;
  friendP1Wins: number;
  roundsWon: number;
  roundsLost: number;
  roundsDrawn: number;
  bestStreak: number;
  currentStreak: number;
  moveCounts: Record<Move, number>;
}
```

---

## 7. Phased Task Breakdown

### Phase 0 — Foundation
- [ ] Extend `src/app/globals.css`: custom theme tokens/variables, gradient background utilities, gesture accent colors, reveal/confetti keyframes (keep the two required imports first).
- [ ] Update `layout.tsx` metadata (title/description), keep font variables, ensure body/layout fills viewport properly.
- [ ] Build `ui/` primitives: `GestureIcon`, brand mark, background glow layer.
- [ ] Verify theme light/dark tokens with a tiny preview.

### Phase 1 — Game Engine (pure logic)
- [ ] `lib/rps.ts`: `Move`, `getRoundOutcome(p1, p2)`, `cpuChooseMove(difficulty, history)`, move metadata.
- [ ] `lib/gameReducer.ts`: phases, actions, reducer, score/match-over derivation, draw replay, rematch/reset.
- [ ] Optional unit tests for outcome matrix + CPU validity + reducer transitions (Vitest added as dev dep — see Testing).

### Phase 2 — Core Layout & Mode Selection
- [ ] `GameShell` client component + responsive page shell (header with title, theme/settings buttons, main content).
- [ ] `ModeSelect` with two rich mode cards (VS Computer / VS Friend), rules modal trigger, keyboard focus order.
- [ ] Basic responsive sanity check at 320px / 768px / 1280px.

### Phase 3 — VS Computer Flow
- [ ] `ChoicePicker` with 3 gesture cards, keyboard shortcuts (`1/2/3`, `R/P/S`), disabled/busy states, press animation.
- [ ] CPU turn: brief "thinking" delay + countdown text, then reveal.
- [ ] `RoundReveal` showing both hands, outcome banner with icon + text, score bump.
- [ ] `Scoreboard` (P1/CPU, target, round, streak).
- [ ] `MatchResult` screen with rematch/change mode.
- [ ] Round history strip.

### Phase 4 — VS Friend Flow
- [ ] Setup for player names + match length.
- [ ] P1 pick → `HandoffScreen` masking the arena and clearing pending move from visible/accessible DOM → P2 pick → reveal.
- [ ] Ensure P2 cannot see P1 move before reveal; test with keyboard/screen-reader flow (aria-live only announces non-secret info).
- [ ] Match result for friend mode (P1/P2 labels, no CPU wording).

### Phase 5 — Settings, Persistence & Extras
- [ ] `useLocalStorage` (hydration-safe) + `lib/stats.ts` schema.
- [ ] Theme toggle (light/dark/system) wired to root class/attribute per HeroUI dark-mode docs.
- [ ] Settings panel: sound switch, difficulty, match length, reset stats (`AlertDialog`).
- [ ] `useSound` Web Audio effects (pick, tick, win/lose/draw), starts only after user gesture.
- [ ] Stats panel (all-time W/L/D, streaks, favorite move) + win-streak badge.
- [ ] Share/copy result on match end.
- [ ] Lightweight win celebration (CSS confetti/burst), disabled under reduced motion.
- [ ] CPU difficulty implementations (easy/medium/hard).

### Phase 6 — Polish & Accessibility
- [ ] Motion pass: transitions, countdown pulse, reveal flip/pop, result shake/pop, score bump; honor `prefers-reduced-motion`.
- [ ] Full keyboard navigation + visible focus rings + Enter/Space activation; no hover-only affordances.
- [ ] Screen-reader labels for gesture buttons, `aria-live="polite"` result region, modal focus trap (HeroUI built-in).
- [ ] Responsive QA: 320px, 375px, 768px, 1024px, 1440px; landscape phone; `dvh`/safe-area handling.
- [ ] Empty/edge states: rematch mid-series, changing settings mid-match, refresh during match (confirm discard or reset cleanly).

### Phase 7 — Verification
- [ ] `npm run lint`
- [ ] `npx next typegen && npx tsc --noEmit`
- [ ] `npm run build`
- [ ] Manual test matrix:
  - CPU win/lose/draw, series to target, draw replay, difficulty behavior.
  - Friend full match incl. handoff privacy (inspect DOM), names, rematch.
  - Theme toggle persists after reload; sound toggle persists; reset stats works.
  - Keyboard-only play; reduced-motion mode; mobile touch.
- [ ] (If tests added) `npm test` for engine + reducer.

---

## 8. Testing Approach

The repo currently has **no test suite**. Game rules and reducer are pure and easy to test, so recommend adding **Vitest** (dev-only) for `lib/rps.ts` and `lib/gameReducer.ts`:

- Outcome table: all 9 move combos.
- CPU move always valid, respects difficulty constraints.
- Reducer: win increments score, draw replays round without scoring, match ends at target, rematch resets scores but keeps history policy consistent, invalid actions are no-ops.
- Stats persistence helper round-trips and tolerates missing/corrupt localStorage.

If you prefer zero new dependencies, skip Vitest for v1 and verify logic via the manual matrix above — decision needed before Phase 1.

---

## 9. Open Decisions for You

1. **Match default**: first to 3 wins (best of 5) as default, with 1-round "quick match" option — OK?
2. **Win target options**: first to 1 / 3 / 5 wins — or fixed rounds (e.g., 5 rounds total)?
3. **CPU difficulty**: include Easy/Medium/Hard in v1, or start with a single fair random CPU?
4. **Sound**: Web Audio generated sounds (no assets), muted by default — OK?
5. **Persistence**: include localStorage stats + settings in v1, or keep v1 stateless?
6. **Tests**: add Vitest for engine/reducer, or rely on manual verification?
7. **Extra features**: which of the suggested extras do you want in v1 vs later? (My pick for v1: difficulty, scoreboard/series, round history, stats, settings, sound, share result, reduced-motion; skip online play and achievements.)
