"use client";

import { Chip } from "@heroui/react";
import type { GameState } from "@/lib/gameReducer";
import {
  getCurrentStreak,
  getDisplayRoundNumber,
} from "@/lib/gameReducer";
import { FlameIcon } from "../ui/icons";

interface ScoreboardProps {
  state: GameState;
}

function PlayerScore({
  name,
  caption,
  score,
  target,
  accent,
  align,
}: {
  name: string;
  caption: string;
  score: number;
  target: number;
  accent: string;
  align: "left" | "right";
}) {
  const isRight = align === "right";

  return (
    <div
      className={`flex min-w-0 flex-1 flex-col gap-1.5 ${
        isRight ? "items-end text-right" : "items-start text-left"
      }`}
    >
      <div
        className={`flex min-w-0 items-center gap-1.5 ${
          isRight ? "flex-row-reverse" : ""
        }`}
      >
        <span
          className="size-2 shrink-0 rounded-full"
          style={{
            backgroundColor: accent,
            boxShadow: `0 0 12px ${accent}`,
          }}
        />
        <p className="truncate text-sm font-semibold sm:text-base">{name}</p>
      </div>

      <div
        className={`flex items-center gap-2 ${
          isRight ? "flex-row-reverse" : ""
        }`}
      >
        <span
          key={score}
          className="score-value font-mono text-3xl leading-none font-semibold sm:text-4xl"
          style={{ color: accent }}
        >
          {score}
        </span>
        <div
          className="flex flex-wrap gap-1"
          aria-label={`${score} of ${target} wins`}
        >
          {Array.from({ length: target }, (_, index) => (
            <span
              key={index}
              className="h-1.5 w-3.5 rounded-full transition-colors"
              style={
                index < score
                  ? { backgroundColor: accent }
                  : { backgroundColor: "rgba(255,255,255,0.12)" }
              }
            />
          ))}
        </div>
      </div>

      <p className="truncate text-[0.65rem] tracking-[0.16em] text-muted uppercase">
        {caption}
      </p>
    </div>
  );
}

export function Scoreboard({ state }: ScoreboardProps) {
  const { config, scores, rounds } = state;
  const streak = getCurrentStreak(rounds);
  const roundNumber = getDisplayRoundNumber(state);
  const isCpu = config.mode === "cpu";
  const streakName =
    streak.player === "p1"
      ? config.player1Name
      : isCpu
        ? "CPU"
        : config.player2Name;

  return (
    <section
      aria-label="Scoreboard"
      className="glass-panel flex items-stretch gap-2 rounded-3xl p-3 sm:gap-4 sm:p-4"
    >
      <PlayerScore
        name={config.player1Name}
        caption="Player 1"
        score={scores.p1}
        target={config.targetWins}
        accent="var(--color-arena-paper)"
        align="left"
      />

      <div className="flex min-w-0 flex-col items-center justify-center gap-1.5 px-1">
        <Chip size="sm" variant="soft" color="default">
          Round {roundNumber}
        </Chip>
        <p className="hidden text-[0.6rem] font-medium tracking-[0.18em] text-muted uppercase sm:block">
          First to {config.targetWins}
        </p>
        {streak.count >= 2 && streak.player && (
          <Chip
            size="sm"
            variant="soft"
            color="warning"
            className="animate-pop"
          >
            <FlameIcon className="size-3" />
            <span className="hidden sm:inline">
              {streakName}: {streak.count} in a row
            </span>
            <span className="sm:hidden">×{streak.count}</span>
          </Chip>
        )}
      </div>

      <PlayerScore
        name={isCpu ? "CPU" : config.player2Name}
        caption={isCpu ? "Opponent" : "Player 2"}
        score={scores.p2}
        target={config.targetWins}
        accent={isCpu ? "var(--color-arena-scissors)" : "var(--color-arena-rock)"}
        align="right"
      />
    </section>
  );
}
