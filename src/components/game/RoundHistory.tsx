"use client";

import { Chip } from "@heroui/react";
import type { MatchConfig, RoundRecord } from "@/lib/gameReducer";
import { MOVE_META } from "@/lib/rps";
import { GestureIcon } from "../ui/GestureIcon";

interface RoundHistoryProps {
  rounds: readonly RoundRecord[];
  config: MatchConfig;
}

function outcomeSummary(round: RoundRecord, config: MatchConfig): string {
  const p1 = config.player1Name;
  const p2 = config.mode === "cpu" ? "CPU" : config.player2Name;
  if (round.outcomeForP1 === "draw") return "Draw";
  if (round.outcomeForP1 === "win") return `${p1} won`;
  return `${p2} won`;
}

export function RoundHistory({ rounds, config }: RoundHistoryProps) {
  if (rounds.length === 0) return null;

  const recent = [...rounds].reverse().slice(0, 10);

  return (
    <section
      aria-label="Round history"
      className="glass-panel rounded-3xl p-4 sm:p-5"
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">Round history</h2>
        <span className="text-xs text-muted">
          {rounds.length} round{rounds.length === 1 ? "" : "s"} played
        </span>
      </div>

      <ol className="flex gap-2 overflow-x-auto pb-1">
        {recent.map((round) => {
          const p1Meta = MOVE_META[round.p1];
          const p2Meta = MOVE_META[round.p2];
          const p1Name = config.player1Name;
          const p2Name = config.mode === "cpu" ? "CPU" : config.player2Name;
          const color =
            round.outcomeForP1 === "win"
              ? "success"
              : round.outcomeForP1 === "lose"
                ? "danger"
                : "default";

          return (
            <li
              key={round.round}
              className="flex shrink-0 items-center gap-2 rounded-2xl border border-white/8 bg-white/[0.03] px-3 py-2"
              aria-label={`Round ${round.round}: ${p1Name} played ${p1Meta.label}, ${p2Name} played ${p2Meta.label}. ${outcomeSummary(round, config)}.`}
            >
              <span className="font-mono text-[0.65rem] text-muted">
                R{round.round}
              </span>
              <span className="flex items-center gap-1.5" aria-hidden="true">
                <GestureIcon
                  move={round.p1}
                  className="size-4"
                  style={{ color: p1Meta.accent }}
                />
                <span className="text-[0.65rem] text-muted">vs</span>
                <GestureIcon
                  move={round.p2}
                  className="size-4"
                  style={{ color: p2Meta.accent }}
                />
              </span>
              <Chip size="sm" variant="soft" color={color}>
                {round.outcomeForP1 === "win"
                  ? "W"
                  : round.outcomeForP1 === "lose"
                    ? "L"
                    : "D"}
              </Chip>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
