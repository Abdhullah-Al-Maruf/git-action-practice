"use client";

import type { CSSProperties } from "react";
import { Button } from "@heroui/react";
import type { MatchConfig, RevealData } from "@/lib/gameReducer";
import { MOVE_META } from "@/lib/rps";
import type { Move, Outcome } from "@/lib/rps";
import {
  ArrowRightIcon,
  CheckIcon,
  MinusIcon,
  XIcon,
} from "../ui/icons";
import { GestureIcon } from "../ui/GestureIcon";

interface RoundRevealProps {
  stage: "revealing" | "round-result";
  reveal: RevealData;
  config: MatchConfig;
  roundNumber: number;
  isMatchPoint: boolean;
  onNextRound: () => void;
}

function outcomeText(
  outcome: Outcome,
  config: MatchConfig,
): string {
  const p1 = config.player1Name;
  const p2 = config.mode === "cpu" ? "CPU" : config.player2Name;
  if (outcome === "draw") return "It's a draw — replay the round!";
  if (config.mode === "cpu") {
    return outcome === "win" ? "You win this round!" : "CPU takes this round";
  }
  return outcome === "win" ? `${p1} takes the round` : `${p2} takes the round`;
}

const OUTCOME_ACCENT: Record<Outcome, string> = {
  win: "var(--color-arena-win)",
  lose: "var(--color-arena-lose)",
  draw: "var(--color-arena-draw)",
};

function HandCard({
  label,
  move,
}: {
  label: string;
  move: Move | null;
}) {
  const meta = move ? MOVE_META[move] : null;
  const accent = meta?.accent ?? "var(--muted)";

  return (
    <div
      className="flex min-w-0 flex-col items-center gap-3"
      style={{ "--gesture": accent } as CSSProperties}
    >
      <div
        className={`hand-card ${
          move ? "animate-reveal" : "hand-card--hidden"
        }`}
      >
        {move ? (
          <GestureIcon move={move} className="size-12 sm:size-20" />
        ) : (
          <span className="text-3xl font-semibold">?</span>
        )}
      </div>
      <div className="min-w-0 text-center">
        <p className="truncate text-sm font-semibold sm:text-base">{label}</p>
        <p className="text-xs text-muted">
          {move && meta ? meta.label : "Locked in"}
        </p>
      </div>
    </div>
  );
}

export function RoundReveal({
  stage,
  reveal,
  config,
  roundNumber,
  isMatchPoint,
  onNextRound,
}: RoundRevealProps) {
  const isRevealed = stage === "round-result";
  const p1Name = config.player1Name;
  const p2Name = config.mode === "cpu" ? "CPU" : config.player2Name;
  const outcome = reveal.outcomeForP1;
  const banner = outcomeText(outcome, config);

  return (
    <div className="flex flex-col items-center gap-5 py-2 sm:gap-6 sm:py-4">
      <p className="font-mono text-[0.65rem] uppercase tracking-[0.3em] text-muted">
        {isRevealed ? `Round ${roundNumber} result` : "Showdown"}
      </p>

      <div className="grid w-full max-w-2xl grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-6">
        <HandCard label={p1Name} move={isRevealed ? reveal.p1 : null} />
        <span className="font-mono text-xs font-semibold uppercase tracking-[0.25em] text-muted">
          vs
        </span>
        <HandCard label={p2Name} move={isRevealed ? reveal.p2 : null} />
      </div>

      {isRevealed ? (
        <>
          <div
            role="status"
            aria-live="polite"
            className="outcome-banner text-sm sm:text-base"
            style={
              { "--outcome": OUTCOME_ACCENT[outcome] } as CSSProperties
            }
          >
            {outcome === "win" && <CheckIcon className="size-5" />}
            {outcome === "lose" && <XIcon className="size-5" />}
            {outcome === "draw" && <MinusIcon className="size-5" />}
            <span>{banner}</span>
          </div>

          <Button
            size="lg"
            className="w-full max-w-xs gap-2"
            onPress={onNextRound}
          >
            {isMatchPoint ? "See final results" : "Next round"}
            <ArrowRightIcon className="size-4" />
          </Button>
        </>
      ) : (
        <div className="flex flex-col items-center gap-2 text-center">
          <p className="reveal-chant text-lg font-semibold tracking-tight sm:text-xl">
            Rock · Paper · Scissors…
          </p>
          <p className="text-xs text-muted">Get ready…</p>
        </div>
      )}
    </div>
  );
}
