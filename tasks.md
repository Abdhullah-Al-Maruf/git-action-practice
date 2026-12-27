# Rock Paper Scissors — Task Breakdown

Derived from `plan.md`. Tasks are small, ordered, and acceptance-tested. Check a box when complete.

**Assumed defaults** (from `plan.md` open decisions — tell me if you want any changed):
match = first to 3 wins (options: 1 / 3 / 5), CPU = Easy/Medium/Hard, sound = off by default (Web Audio), persistence = localStorage for settings + stats, Vitest = recommended (optional), extras = difficulty, history, stats, theme, sound, share, reduced-motion (no online play / achievements).

**Sizes**: S ≈ under 1h, M ≈ 1–3h, L ≈ half-day.

---

## Milestone M0 — Setup & Design Foundation

- [ ] **T0.1 — Confirm open decisions & create task board** · S · deps: none
  Accept the defaults above (or list changes). Create a working checklist from this file.

- [ ] **T0.2 — Define theme tokens & base styles** (`src/app/globals.css`) · M · deps: T0.1
  Keep `@import "tailwindcss";` first and `@import "@heroui/styles";` second. Add gesture accent colors (rock/paper/scissors), win/lose/draw semantic colors, gradient/aurora background utilities, and base font/body styling.
  Done: styles compile in dev; both required imports intact.

- [ ] **T0.3 — Update root layout & metadata** (`src/app/layout.tsx`) · S · deps: none
  Set app title/description, clean up body classes, ensure full-height layout using existing Geist font variables. Keep `LayoutProps<"/">`.
  Done: page renders full height with no scroll gaps; metadata correct.

- [ ] **T0.4 — Build shared UI primitives** (`src/components/ui/`) · M · deps: T0.2
  `GestureIcon` (inline SVG for rock/paper/scissors — no emoji), brand/logo mark, decorative background glow component.
  Done: icons render crisply at all sizes; typed props; no external icon dependency.

- [ ] **T0.5 — Add keyframes & motion utilities** (`src/app/globals.css` or component CSS) · S · deps: T0.2
  Keyframes for card press/hover, countdown pulse, reveal pop/flip, result banner entrance, score bump, confetti burst. All wrapped behind `prefers-reduced-motion` guard.
  Done: animations defined once and reusable via class names.

---

## Milestone M1 — Game Engine (pure TypeScript)

- [ ] **T1.1 — Game rules module** (`src/lib/rps.ts`) · S · deps: none
  Types `Move`, `Outcome`; `getRoundOutcome(p1, p2)` covering all 9 combos; move metadata (label, accent key); no React/DOM imports.
  Done: exhaustive typed logic, no `any`.

- [ ] **T1.2 — CPU strategy module** (`src/lib/rps.ts` or `src/lib/cpu.ts`) · M · deps: T1.1
  `cpuChooseMove(difficulty, history)`:
  Easy = uniform random; Medium = avoids 3-peats / mild pattern weighting; Hard = Markov/frequency counter of player's recent moves with randomness injection. Always returns a valid `Move`.
  Done: all difficulties callable from pure function; no state leaks.

- [ ] **T1.3 — Game state machine / reducer** (`src/lib/gameReducer.ts`) · L · deps: T1.1, T1.2
  Phases: `mode-select` → `setup` → `choosing` → `handoff` → `revealing` → `round-result` → `match-over` (draws replay round). Actions: select mode, configure match, select move, handoff ack, reveal done, next round, rematch, change mode, reset. Derive `isMatchOver`, target wins, round number.
  Done: reducer is pure, all transitions typed, invalid actions are no-ops.

- [ ] **T1.4 — Unit tests for engine & reducer** (`src/lib/*.test.ts`) · M · deps: T1.3 · **decision needed**
  If Vitest approved: add dev dep + config, cover outcome matrix, CPU validity, scoring, draw replay, match end, rematch reset, invalid actions. If declined: skip and note manual verification in T7.3.
  Done: `npm test` passes (or task explicitly skipped in writing).

- [ ] **T1.5 — Game state hook** (`src/hooks/useGame.ts`) · M · deps: T1.3
  Wrap `useReducer`, own phase timers (CPU think/countdown, reveal hold) with cleanup, expose typed state + actions to UI.
  Done: timers never fire after unmount/phase change; rematch/change-mode resets cleanly.

---

## Milestone M2 — App Shell & Mode Selection

- [ ] **T2.1 — Client shell & page wiring** (`src/components/game/GameShell.tsx`, `src/app/page.tsx`) · M · deps: T1.5, T0.3
  `GameShell` is `"use client"`; renders header (logo/title, theme toggle, settings trigger), responsive main container, and phase-based screen routing.
  Done: mobile and desktop containers centered with max width; no hydration warnings.

- [ ] **T2.2 — Mode selection screen** (`src/components/game/ModeSelect.tsx`) · M · deps: T2.1, T0.4
  Two HeroUI `Card`/compound interactive mode cards: VS Computer and VS Friend, plus rules button. Clear hover/focus states, mobile-stacked layout.
  Done: selecting a mode advances state; keyboard operable.

- [ ] **T2.3 — Rules modal** (`src/components/game/RulesModal.tsx`) · S · deps: T2.2
  HeroUI `Modal` explaining rules (rock beats scissors, etc.) and keyboard shortcuts using `Kbd`.
  Done: opens/closes via keyboard and pointer; focus returns to trigger.

- [ ] **T2.4 — Match setup screen** (`src/components/game/MatchSetup.tsx`) · M · deps: T2.2
  Mode-specific labels: difficulty (CPU only) via `ToggleButtonGroup`/`Select`, match length (1/3/5 wins), player names (friend mode, with sensible defaults and max length validation).
  Done: values flow into reducer config; back action returns to mode select.

---

## Milestone M3 — VS Computer Gameplay

- [ ] **T3.1 — Scoreboard component** (`src/components/game/Scoreboard.tsx`) · M · deps: T2.1
  Player/CPU labels, live scores, target wins, current round, win-streak chip/badge; responsive compact mobile / expanded desktop variants.
  Done: updates instantly on score change; accessible text labels.

- [ ] **T3.2 — Choice picker** (`src/components/game/ChoicePicker.tsx`) · M · deps: T0.4, T2.2
  Three large gesture cards using GestureIcon + label; keyboard shortcuts `1/2/3` and `R/P/S`; disabled/busy state; press animation; `aria-label`s.
  Done: mouse, touch, and keyboard all fire selection once; layout works at 320px.

- [ ] **T3.3 — Arena & countdown** (`src/components/game/GameArena.tsx`) · M · deps: T1.5, T3.2
  Renders prompt, CPU thinking/countdown ("Rock… Paper… Scissors… Shoot!"), then hands off to reveal. Reduced-motion skips/minimizes delays.
  Done: phase transitions run through reducer without stale closures.

- [ ] **T3.4 — Round reveal** (`src/components/game/RoundReveal.tsx`) · M · deps: T3.3, T0.5
  Shows both chosen gestures head-to-head with labels, outcome banner (You win / CPU wins / Draw) with icon + color, score bump animation.
  Done: all 3 outcomes visually distinct by icon + text + color; `aria-live="polite"` announces outcome.

- [ ] **T3.5 — Round history strip** (`src/components/game/RoundHistory.tsx`) · S · deps: T3.4
  Recent rounds showing P1 move vs opponent move and outcome indicator; horizontally scrollable on mobile.
  Done: persists across rounds within match; resets on new match/rematch per chosen policy.

- [ ] **T3.6 — Match end screen** (`src/components/game/MatchResult.tsx`) · M · deps: T3.4
  Winner announcement, final score, stats summary, Rematch and Change Mode buttons. CPU mode wording only.
  Done: rematch resets match state keeping config; change mode returns to mode select.

---

## Milestone M4 — VS Friend (Pass-and-Play)

- [ ] **T4.1 — Turn indicator & friend arena** (`src/components/game/GameArena.tsx`) · S · deps: T2.4, T3.2
  Friend mode shows whose turn it is (P1/P2 names) and hides opponent's pending pick.
  Done: P2 turn prompt shows only P2's controls; P1's not-yet-revealed choice is absent from DOM and aria live regions.

- [ ] **T4.2 — Handoff privacy screen** (`src/components/game/HandoffScreen.tsx`) · M · deps: T4.1
  Overlay between P1 and P2 choices ("Pass device to <P2 name>" + Continue). Arena content is not mounted/visible underneath.
  Done: no peek path via scrolling, DOM inspection text, or back navigation within the app.

- [ ] **T4.3 — Friend reveal & result** (`src/components/game/RoundReveal.tsx`, `MatchResult.tsx`) · S · deps: T4.2, T3.4
  Reveal shows both picks with player names; result uses P1/P2 wording and match winner uses the friend-mode variant.
  Done: no CPU-specific copy leaks into friend mode.

- [ ] **T4.4 — Friend mode manual QA pass** · S · deps: T4.3
  Play a full best-of-3 with keyboard only and touch only; verify handoff privacy, draws, rematch, and name display.
  Done: pass criteria met; note any fixes as follow-up tasks.

---

## Milestone M5 — Settings, Persistence & Extras

- [ ] **T5.1 — Safe localStorage hook** (`src/hooks/useLocalStorage.ts`) · S · deps: none
  Hydration-safe read/write with schema-versioned key, try/catch for corrupt/unavailable storage, SSR-safe defaults.
  Done: no hydration mismatch; corrupt values fall back to defaults.

- [ ] **T5.2 — Stats module & persistence** (`src/lib/stats.ts`) · M · deps: T5.1, T1.1
  Track all-time matches, rounds W/L/D, best/current win streak, move counts, favorite move. Pure update function + read/write wrapper.
  Done: stats update once per completed match/round as specified; reset supported.

- [ ] **T5.3 — Theme provider/toggle** (`src/components/game/ThemeToggle.tsx`, root wiring) · M · deps: T5.1, T0.2
  Light / dark / system toggle following HeroUI dark-mode docs, persisted, applied before paint to avoid flash.
  Done: theme persists across reload; system change respected in system mode.

- [ ] **T5.4 — Sound effect hook** (`src/hooks/useSound.ts`) · M · deps: T5.1
  Web Audio generated effects (pick, tick, win, lose, draw), unlocked on first user gesture, respects mute setting.
  Done: no console errors before gesture; mute toggle silences all effects immediately.

- [ ] **T5.5 — Settings panel/modal** (`src/components/game/SettingsModal.tsx`) · M · deps: T5.3, T5.4, T5.2
  Controls: theme, sound on/off (default off), reset stats with HeroUI `AlertDialog` confirmation, current match info/reset match option.
  Done: changes persist; reset stats confirms before clearing; accessible dialog.

- [ ] **T5.6 — Stats panel & streak badges** (`src/components/game/StatsPanel.tsx`) · M · deps: T5.2
  All-time stats display (W/L/D, win rate, streaks, favorite move), empty state for new players; "On fire" chip at 3+ win streak.
  Done: matches two consecutive games' persisted data; resets display on stats reset.

- [ ] **T5.7 — Share result** (`src/lib/copy.ts`, `MatchResult.tsx`) · S · deps: T3.6
  "Copy result" button builds readable summary text (mode, score, streak if notable), uses clipboard API with HeroUI `Toast` feedback and fallback behavior.
  Done: works on mobile/desktop; failure shows graceful feedback.

- [ ] **T5.8 — Win celebration effect** (`src/components/game/Celebration.tsx`) · S · deps: T0.5, T5.4
  Lightweight CSS/DOM confetti burst or glow rings on match win; disabled under reduced motion.
  Done: no layout shift, no long-running timers after unmount.

---

## Milestone M6 — Polish, Accessibility & Responsive QA

- [ ] **T6.1 — Motion polish pass** · M · deps: M3, M4, T5.8
  Tune transitions/timing on card press, countdown, reveal, result banner, score bump. Ensure `prefers-reduced-motion: reduce` removes/shortens all motion and delays.
  Done: animations feel consistent; reduced-motion run is fully usable and near-instant.

- [ ] **T6.2 — Keyboard & focus audit** · M · deps: M3, M4, T5.5
  Tab order logical on every screen, Enter/Space activate custom controls, shortcuts ignored while dialogs open or typing names, Escape closes modals, focus restored.
  Done: complete match playable without mouse; documented shortcuts match behavior.

- [ ] **T6.3 — Screen-reader & semantics audit** · S · deps: T6.2
  Landmarks/headings hierarchy, button names, decorative SVGs `aria-hidden`, result announcements not duplicated, color-independent outcome cues.
  Done: audit checklist passes; no critical axe-style issues found manually.

- [ ] **T6.4 — Responsive QA matrix** · M · deps: M3, M4
  Test widths 320 / 375 / 768 / 1024 / 1440 plus landscape mobile: no horizontal scroll, touch targets ≥ 44px, safe-area padding, readable typography, choice cards reachable.
  Done: fix issues found; record results in PR/notes.

- [ ] **T6.5 — Edge-case handling** · S · deps: M5
  Mid-match reload (state resets cleanly, no corrupt persistence), rapid double-click picks, changing settings mid-match, empty/corrupt localStorage, timer cleanup.
  Done: no stale timers, double-scoring, or runtime errors.

- [ ] **T6.6 — Copy & content polish** · S · deps: M4, T5.6
  Consistent wording (CPU vs Computer, Player names), error/empty states, metadata/og title, README quick usage note if useful.
  Done: no placeholder text or "Create Next App" remnants in UI.

---

## Milestone M7 — Verification & Handoff

- [ ] **T7.1 — Lint & typecheck** · S · deps: all code tasks
  Run `npm run lint` and `npx next typegen && npx tsc --noEmit`. Fix all errors (no suppression without reason).
  Done: both commands exit cleanly.

- [ ] **T7.2 — Production build** · S · deps: T7.1
  Run `npm run build` and smoke-test `npm run start` locally.
  Done: build succeeds; production page loads and a quick match plays without console errors.

- [ ] **T7.3 — Final acceptance walkthrough** · M · deps: T7.2
  Play through checklist: CPU win/lose/draw, each difficulty, series target, draw replay, friend mode privacy, rematch/change mode, theme/sound persistence, stats/reset, share, keyboard-only, reduced motion, mobile widths.
  Done: every checklist item verified; known limitations noted in final summary.

- [ ] **T7.4 — Final diff review** · S · deps: T7.3
  Review `git diff` against `plan.md` scope, remove debug code, confirm only intended files changed.
  Done: summary of changes + how to run included in handoff message.

---

## Suggested Execution Order (Milestones)

1. **M0** foundation → **M1** engine (pure logic first) → **M2** shell & mode select.
2. **M3** CPU mode (playable vertical slice) → **M4** friend mode.
3. **M5** persistence, settings, extras → **M6** polish & a11y → **M7** verification.

**Fastest playable demo**: M0.2–M0.4 → M1.1, M1.3, M1.5 → M2.1, M2.2 → M3.1–M3.4 → M3.6. Everything else layers on top.
