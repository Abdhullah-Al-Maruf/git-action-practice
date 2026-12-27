import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  configForMode,
  createInitialState,
  gameReducer,
} from "@/lib/gameReducer";
import type { GameState } from "@/lib/gameReducer";
import { GameShell } from "./GameShell";
import { MatchResult } from "./MatchResult";
import { MatchSetup } from "./MatchSetup";
import { MatchView } from "./MatchView";
import { ModeSelect } from "./ModeSelect";

function renderModeSelect(): string {
  return renderToStaticMarkup(<ModeSelect onSelectMode={() => {}} />);
}

function renderSetup(state: GameState): string {
  return renderToStaticMarkup(
    <MatchSetup config={state.config} onStart={() => {}} onBack={() => {}} />,
  );
}

function renderMatchView(
  state: GameState,
  actions: Partial<{
    onChooseMove: () => void;
    onAckHandoff: () => void;
    onNextRound: () => void;
  }> = {},
): string {
  return renderToStaticMarkup(
    <MatchView
      state={state}
      onChooseMove={actions.onChooseMove ?? (() => {})}
      onAckHandoff={actions.onAckHandoff ?? (() => {})}
      onNextRound={actions.onNextRound ?? (() => {})}
    />,
  );
}

function renderResult(state: GameState): string {
  return renderToStaticMarkup(
    <MatchResult state={state} onRematch={() => {}} onChangeMode={() => {}} />,
  );
}

function setupState(mode: "cpu" | "friend"): GameState {
  return gameReducer(createInitialState(), { type: "SELECT_MODE", mode });
}

function startedState(
  mode: "cpu" | "friend",
  overrides: Partial<GameState["config"]> = {},
): GameState {
  const state = setupState(mode);
  return gameReducer(state, {
    type: "START_MATCH",
    config: { ...configForMode(mode), ...overrides },
  });
}

describe("screen rendering smoke tests", () => {
  it("renders the initial GameShell with both modes", () => {
    const markup = renderToStaticMarkup(<GameShell />);
    expect(markup).toContain("RPS");
    expect(markup).toContain("VS Computer");
    expect(markup).toContain("VS Friend");
    expect(markup).toContain("How to play");
  });

  it("renders mode selection with actions wired", () => {
    expect(renderModeSelect()).toContain("Play vs Computer");
    expect(renderModeSelect()).toContain("Play with a friend");
  });

  it("renders CPU setup with difficulty and friend setup with names", () => {
    const cpuMarkup = renderSetup(setupState("cpu"));
    expect(cpuMarkup).toContain("CPU difficulty");
    expect(cpuMarkup).toContain("First to 3");

    const friendMarkup = renderSetup(setupState("friend"));
    expect(friendMarkup).toContain("Player 2 name");
    expect(friendMarkup).not.toContain("CPU difficulty");
  });

  it("renders the CPU choice screen", () => {
    const markup = renderMatchView(startedState("cpu"));
    expect(markup).toContain("Choose your first move");
    expect(markup).toContain("Choose Rock");
    expect(markup).toContain("Choose Paper");
    expect(markup).toContain("Choose Scissors");
  });

  it("hides the reveal during the showdown beat", () => {
    let state = startedState("cpu");
    state = gameReducer(state, {
      type: "CHOOSE_MOVE",
      move: "rock",
      cpuMove: "scissors",
    });
    expect(state.phase).toBe("revealing");
    const markup = renderMatchView(state);
    expect(markup).toContain("Showdown");
    expect(markup).toContain("Get ready");
    expect(markup).not.toContain("You win this round");
  });

  it("renders the round result with outcome and history", () => {
    let state = startedState("cpu", { targetWins: 1 });
    state = gameReducer(state, {
      type: "CHOOSE_MOVE",
      move: "rock",
      cpuMove: "scissors",
    });
    state = gameReducer(state, { type: "REVEAL_COMPLETE" });
    const markup = renderMatchView(state);
    expect(markup).toContain("Round 1 result");
    expect(markup).toContain("You win this round!");
    expect(markup).toContain("Round history");
    expect(markup).toContain("See final results");
  });

  it("renders friend handoff without exposing P1's pick", () => {
    let state = startedState("friend");
    state = gameReducer(state, { type: "CHOOSE_MOVE", move: "rock" });
    expect(state.phase).toBe("handoff");
    const markup = renderMatchView(state);
    expect(markup).toContain("Pass the device to Player 2");
    expect(markup).not.toContain("Choose Rock");
    expect(markup).not.toContain("Locked in");
  });

  it("renders friend turn 2 and the friend reveal", () => {
    let state = startedState("friend");
    state = gameReducer(state, { type: "CHOOSE_MOVE", move: "rock" });
    state = gameReducer(state, { type: "ACK_HANDOFF" });
    const choosingMarkup = renderMatchView(state);
    expect(choosingMarkup).toContain("Player 2, your turn");
    // P1's pending pick is still never rendered as part of the prompt.
    expect(choosingMarkup).not.toContain("Player 1 picked rock");

    state = gameReducer(state, { type: "CHOOSE_MOVE", move: "scissors" });
    state = gameReducer(state, { type: "REVEAL_COMPLETE" });
    const revealMarkup = renderMatchView(state);
    expect(revealMarkup).toContain("Player 1 takes the round");
    expect(revealMarkup).not.toContain("CPU takes this round");
  });

  it("renders the match result for both modes", () => {
    let cpuState = startedState("cpu", { targetWins: 1 });
    cpuState = gameReducer(cpuState, {
      type: "CHOOSE_MOVE",
      move: "rock",
      cpuMove: "scissors",
    });
    cpuState = gameReducer(cpuState, { type: "REVEAL_COMPLETE" });
    cpuState = gameReducer(cpuState, { type: "NEXT_ROUND" });
    expect(cpuState.phase).toBe("match-over");
    const cpuMarkup = renderResult(cpuState);
    expect(cpuMarkup).toContain("Victory!");
    expect(cpuMarkup).toContain("Rematch");
    expect(cpuMarkup).toContain("Change mode");

    let friendState = startedState("friend", {
      targetWins: 1,
      player1Name: "Alice",
      player2Name: "Bob",
    });
    friendState = gameReducer(friendState, { type: "CHOOSE_MOVE", move: "rock" });
    friendState = gameReducer(friendState, { type: "ACK_HANDOFF" });
    friendState = gameReducer(friendState, {
      type: "CHOOSE_MOVE",
      move: "paper",
    });
    friendState = gameReducer(friendState, { type: "REVEAL_COMPLETE" });
    friendState = gameReducer(friendState, { type: "NEXT_ROUND" });
    expect(friendState.phase).toBe("match-over");
    const friendMarkup = renderResult(friendState);
    expect(friendMarkup).toContain("Bob wins!");
    expect(friendMarkup).toContain("Alice");
  });
});
