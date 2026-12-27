"use client";

import type { GameState } from "@/lib/gameReducer";
import { isMatchDecided } from "@/lib/gameReducer";
import type { Move } from "@/lib/rps";
import { ChoicePicker } from "./ChoicePicker";
import { HandoffScreen } from "./HandoffScreen";
import { RoundHistory } from "./RoundHistory";
import { RoundReveal } from "./RoundReveal";
import { Scoreboard } from "./Scoreboard";

interface MatchViewProps {
  state: GameState;
  onChooseMove: (move: Move) => void;
  onAckHandoff: () => void;
  onNextRound: () => void;
}

export function MatchView({
  state,
  onChooseMove,
  onAckHandoff,
  onNextRound,
}: MatchViewProps) {
  const { phase, config, rounds, reveal } = state;
  const isFriend = config.mode === "friend";
  const isP2Turn = isFriend && state.currentTurn === 2;
  const roundNumber =
    phase === "round-result" ? Math.max(1, rounds.length) : rounds.length + 1;

  const activePrompt = isFriend
    ? isP2Turn
      ? `${config.player2Name}, your turn`
      : `${config.player1Name}, lock in your pick`
    : rounds.length === 0
      ? "Choose your first move"
      : "What's it going to be?";

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center gap-4 py-2 sm:gap-5">
      <Scoreboard state={state} />

      <section
        aria-label="Game board"
        className="glass-panel rounded-[2rem] p-4 sm:p-8"
      >
        {phase === "choosing" && (
          <div className="flex flex-col gap-6">
            <div className="flex flex-col items-center gap-2 text-center">
              <span className="inline-flex items-center gap-2 font-mono text-[0.65rem] tracking-[0.28em] text-muted uppercase">
                <span
                  className="animate-pop size-1.5 rounded-full bg-arena-win"
                  aria-hidden="true"
                />
                {isFriend
                  ? isP2Turn
                    ? `${config.player2Name}'s turn`
                    : `${config.player1Name}'s turn`
                  : "Your move"}
              </span>
              <h2 className="text-balance text-2xl font-semibold tracking-tight sm:text-3xl">
                {activePrompt}
              </h2>
              {isFriend && (
                <p className="max-w-md text-sm leading-relaxed text-muted">
                  {isP2Turn
                    ? `${config.player2Name}, ${config.player1Name}'s pick is locked in — no peeking!`
                    : `${config.player1Name}, keep your pick under wraps until the pass.`}
                </p>
              )}
            </div>

            <ChoicePicker onSelect={onChooseMove} />
          </div>
        )}

        {phase === "handoff" && (
          <HandoffScreen
            previousPlayerName={config.player1Name}
            nextPlayerName={config.player2Name}
            onContinue={onAckHandoff}
          />
        )}

        {(phase === "revealing" || phase === "round-result") && reveal && (
          <RoundReveal
            stage={phase}
            reveal={reveal}
            config={config}
            roundNumber={roundNumber}
            isMatchPoint={isMatchDecided(state)}
            onNextRound={onNextRound}
          />
        )}
      </section>

      {rounds.length > 0 && (
        <RoundHistory rounds={rounds} config={config} />
      )}
    </div>
  );
}
