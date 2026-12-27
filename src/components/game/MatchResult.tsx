"use client";

import type { CSSProperties } from "react";
import { Button, Chip } from "@heroui/react";
import type { GameState } from "@/lib/gameReducer";
import { getCurrentStreak, getWinner } from "@/lib/gameReducer";
import { ArrowLeftIcon, RefreshIcon, TrophyIcon } from "../ui/icons";
import { RoundHistory } from "./RoundHistory";

interface MatchResultProps {
  state: GameState;
  onRematch: () => void;
  onChangeMode: () => void;
}

export function MatchResult({
  state,
  onRematch,
  onChangeMode,
}: MatchResultProps) {
  const { config, scores, rounds } = state;
  const winner = getWinner(state);
  const winnerIsP1 = winner === "p1";
  const isCpu = config.mode === "cpu";
  const winnerName = winnerIsP1
    ? config.player1Name
    : isCpu
      ? "CPU"
      : config.player2Name;
  const loserName = winnerIsP1
    ? isCpu
      ? "CPU"
      : config.player2Name
    : config.player1Name;

  const title = isCpu
    ? winnerIsP1
      ? "Victory!"
      : "CPU takes it"
    : `${winnerName} wins!`;
  const subtitle = isCpu
    ? winnerIsP1
      ? `You outplayed the machine ${scores.p1}–${scores.p2}.`
      : `The machine read you this time, ${scores.p1}–${scores.p2}. Run it back?`
    : `${winnerName} takes the series over ${loserName}, ${scores.p1}–${scores.p2}.`;

  const draws = rounds.filter((round) => round.outcomeForP1 === "draw").length;
  const streak = getCurrentStreak(rounds);
  const outcomeAccent = winnerIsP1
    ? "var(--color-arena-win)"
    : isCpu
      ? "var(--color-arena-lose)"
      : "var(--color-arena-rock)";

  return (
    <div className="animate-rise mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-5 py-4">
      <section
        className="glass-panel relative overflow-hidden rounded-[2rem] p-6 sm:p-10"
        aria-label="Match result"
      >
        <div
          aria-hidden="true"
          className="result-glow"
          style={{ "--outcome": outcomeAccent } as CSSProperties}
        />

        <div className="relative flex flex-col items-center gap-5 text-center">
          <div
            className="result-ring"
            style={{ "--outcome": outcomeAccent } as CSSProperties}
          >
            <TrophyIcon className="size-9" />
          </div>

          <div className="flex flex-col items-center gap-2">
            <p className="font-mono text-[0.65rem] tracking-[0.3em] text-muted uppercase">
              Match complete ·{" "}
              {isCpu ? `${config.difficulty} CPU` : "Pass & play"}
            </p>
            <h1 className="text-balance text-3xl font-semibold tracking-tight sm:text-5xl">
              {title}
            </h1>
            <p className="max-w-md text-sm leading-relaxed text-muted sm:text-base">
              {subtitle}
            </p>
          </div>

          <div className="grid w-full max-w-sm grid-cols-[1fr_auto_1fr] items-center gap-3">
            <div className="flex min-w-0 flex-col items-end gap-1">
              <p className="w-full truncate text-right text-sm font-semibold sm:text-base">
                {config.player1Name}
              </p>
              <p className="font-mono text-5xl leading-none font-semibold text-arena-paper sm:text-6xl">
                {scores.p1}
              </p>
            </div>
            <span className="font-mono text-lg text-muted">—</span>
            <div className="flex min-w-0 flex-col items-start gap-1">
              <p className="w-full truncate text-left text-sm font-semibold sm:text-base">
                {isCpu ? "CPU" : config.player2Name}
              </p>
              <p className="font-mono text-5xl leading-none font-semibold text-arena-scissors sm:text-6xl">
                {scores.p2}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-2">
            <Chip size="sm" variant="soft" color="default">
              First to {config.targetWins}
            </Chip>
            <Chip size="sm" variant="soft" color="default">
              {rounds.length} round{rounds.length === 1 ? "" : "s"}
            </Chip>
            {draws > 0 && (
              <Chip size="sm" variant="soft" color="default">
                {draws} draw{draws === 1 ? "" : "s"}
              </Chip>
            )}
            {streak.count >= 2 && streak.player && (
              <Chip size="sm" variant="soft" color="warning">
                {streak.count} in a row
              </Chip>
            )}
          </div>

          <div className="flex w-full flex-col gap-2.5 sm:flex-row sm:justify-center">
            <Button
              size="lg"
              className="w-full gap-2 sm:w-auto sm:min-w-44"
              onPress={onRematch}
            >
              <RefreshIcon className="size-4" />
              Rematch
            </Button>
            <Button
              size="lg"
              variant="secondary"
              className="w-full gap-2 sm:w-auto sm:min-w-44"
              onPress={onChangeMode}
            >
              <ArrowLeftIcon className="size-4" />
              Change mode
            </Button>
          </div>
        </div>
      </section>

      <RoundHistory rounds={rounds} config={config} />
    </div>
  );
}
