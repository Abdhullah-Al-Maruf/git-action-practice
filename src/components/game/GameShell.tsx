"use client";

import { Chip } from "@heroui/react";
import { useGame } from "@/hooks/useGame";
import { MOVES } from "@/lib/rps";
import { ArenaBackground } from "./ArenaBackground";
import { MatchResult } from "./MatchResult";
import { MatchSetup } from "./MatchSetup";
import { MatchView } from "./MatchView";
import { ModeSelect } from "./ModeSelect";
import { RulesModal } from "./RulesModal";

function BrandMark() {
  const accents = [
    "var(--color-arena-rock)",
    "var(--color-arena-paper)",
    "var(--color-arena-scissors)",
  ];

  return (
    <div
      aria-hidden="true"
      className="relative grid size-10 place-items-center rounded-2xl border border-white/10 bg-white/5 shadow-[0_10px_30px_-16px_rgba(255,255,255,0.5)]"
    >
      {MOVES.map((move, index) => {
        const positions = [
          "top-1.5 left-1.5",
          "top-1.5 right-1.5",
          "bottom-1.5 left-1/2 -translate-x-1/2",
        ];
        return (
          <span
            key={move}
            className={`absolute size-2 rounded-full ${positions[index]}`}
            style={{
              backgroundColor: accents[index],
              boxShadow: `0 0 10px ${accents[index]}`,
            }}
          />
        );
      })}
    </div>
  );
}

export function GameShell() {
  const { state, actions } = useGame();
  const { phase, config } = state;
  const isActiveMatch =
    phase === "choosing" ||
    phase === "handoff" ||
    phase === "revealing" ||
    phase === "round-result";

  return (
    <div className="relative isolate flex min-h-dvh flex-1 flex-col overflow-x-clip">
      <ArenaBackground />

      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-4 sm:px-6 sm:py-6">
        <div className="flex min-w-0 items-center gap-3">
          <BrandMark />
          <div className="min-w-0">
            <p className="font-mono text-[0.6rem] tracking-[0.28em] text-muted uppercase">
              Hand game
            </p>
            <p className="truncate text-lg font-semibold tracking-tight">
              RPS <span className="text-arena-paper">Arena</span>
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {phase !== "mode-select" && (
            <Chip
              size="sm"
              variant="soft"
              color="accent"
              className="hidden sm:inline-flex"
            >
              {config.mode === "cpu" ? "VS Computer" : "Pass & play"}
            </Chip>
          )}
          <RulesModal />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 pb-10 sm:px-6">
        {phase === "mode-select" && (
          <ModeSelect onSelectMode={actions.selectMode} />
        )}

        {phase === "setup" && (
          <MatchSetup
            config={config}
            onStart={actions.startMatch}
            onBack={actions.backToModeSelect}
          />
        )}

        {isActiveMatch && (
          <MatchView
            state={state}
            onChooseMove={actions.chooseMove}
            onAckHandoff={actions.ackHandoff}
            onNextRound={actions.nextRound}
          />
        )}

        {phase === "match-over" && (
          <MatchResult
            state={state}
            onRematch={actions.rematch}
            onChangeMode={actions.changeMode}
          />
        )}
      </main>
    </div>
  );
}
