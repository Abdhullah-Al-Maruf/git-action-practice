import { describe, expect, it } from "vitest";
import {
  configForMode,
  createInitialState,
  gameReducer,
  getCurrentStreak,
  getDisplayRoundNumber,
  getWinner,
  isMatchDecided,
  normalizeConfig,
} from "./gameReducer";
import type { GameAction, GameState } from "./gameReducer";

function startMatch(
  state: GameState,
  overrides: Partial<GameState["config"]> = {},
): GameState {
  const mode = overrides.mode ?? "cpu";
  return gameReducer(state, {
    type: "START_MATCH",
    config: { ...configForMode(mode), ...overrides },
  });
}

function beginCpuMatch(overrides: Partial<GameState["config"]> = {}): GameState {
  const setup = gameReducer(createInitialState(), {
    type: "SELECT_MODE",
    mode: "cpu",
  });
  return startMatch(setup, { mode: "cpu", ...overrides });
}

function beginFriendMatch(
  overrides: Partial<GameState["config"]> = {},
): GameState {
  const setup = gameReducer(createInitialState(), {
    type: "SELECT_MODE",
    mode: "friend",
  });
  return startMatch(setup, { mode: "friend", ...overrides });
}

function completeRound(state: GameState): GameState {
  const revealed = gameReducer(state, { type: "REVEAL_COMPLETE" });
  return gameReducer(revealed, { type: "NEXT_ROUND" });
}

describe("config helpers", () => {
  it("builds mode defaults", () => {
    expect(configForMode("cpu").player1Name).toBe("You");
    expect(configForMode("cpu").player2Name).toBe("CPU");
    expect(configForMode("friend").player1Name).toBe("Player 1");
    expect(configForMode("friend").player2Name).toBe("Player 2");
  });

  it("normalizes names and invalid options", () => {
    const normalized = normalizeConfig({
      mode: "friend",
      targetWins: 3,
      difficulty: "hard",
      player1Name: "  Alice  ",
      player2Name: "",
    });
    expect(normalized.player1Name).toBe("Alice");
    expect(normalized.player2Name).toBe("Player 2");

    const cpu = normalizeConfig({
      mode: "cpu",
      targetWins: 3,
      difficulty: "easy",
      player1Name: "",
      player2Name: "ignored",
    });
    expect(cpu.player1Name).toBe("You");
    expect(cpu.player2Name).toBe("CPU");
  });
});

describe("game reducer flow", () => {
  it("starts on mode-select and requires SELECT_MODE before START_MATCH", () => {
    const initial = createInitialState();
    expect(initial.phase).toBe("mode-select");
    expect(gameReducer(initial, { type: "START_MATCH", config: initial.config })).toBe(
      initial,
    );

    const setup = gameReducer(initial, { type: "SELECT_MODE", mode: "friend" });
    expect(setup.phase).toBe("setup");
    expect(setup.config.mode).toBe("friend");
  });

  it("runs a full CPU match to first-to-1", () => {
    let state = beginCpuMatch({ targetWins: 1 });
    expect(state.phase).toBe("choosing");

    state = gameReducer(state, {
      type: "CHOOSE_MOVE",
      move: "rock",
      cpuMove: "scissors",
    });
    expect(state.phase).toBe("revealing");
    expect(state.reveal?.outcomeForP1).toBe("win");

    state = gameReducer(state, { type: "REVEAL_COMPLETE" });
    expect(state.phase).toBe("round-result");
    expect(state.scores).toEqual({ p1: 1, p2: 0 });
    expect(state.rounds).toHaveLength(1);
    expect(state.rounds[0]).toEqual({
      round: 1,
      p1: "rock",
      p2: "scissors",
      outcomeForP1: "win",
    });
    expect(isMatchDecided(state)).toBe(true);
    expect(getWinner(state)).toBe("p1");

    state = gameReducer(state, { type: "NEXT_ROUND" });
    expect(state.phase).toBe("match-over");
    expect(getDisplayRoundNumber(state)).toBe(1);
  });

  it("replays draws without scoring but records the round", () => {
    let state = beginCpuMatch({ targetWins: 1 });
    state = gameReducer(state, {
      type: "CHOOSE_MOVE",
      move: "paper",
      cpuMove: "paper",
    });
    state = gameReducer(state, { type: "REVEAL_COMPLETE" });
    expect(state.scores).toEqual({ p1: 0, p2: 0 });
    expect(state.rounds).toHaveLength(1);
    expect(state.lastOutcome).toBe("draw");
    expect(isMatchDecided(state)).toBe(false);

    state = gameReducer(state, { type: "NEXT_ROUND" });
    expect(state.phase).toBe("choosing");
    expect(state.rounds).toHaveLength(1);
    expect(getDisplayRoundNumber(state)).toBe(2);
    expect(state.lastOutcome).toBeNull();
    expect(state.reveal).toBeNull();
  });

  it("ends the match on a CPU win and tracks streaks", () => {
    let state = beginCpuMatch({ targetWins: 3 });

    for (let round = 0; round < 3; round += 1) {
      state = gameReducer(state, {
        type: "CHOOSE_MOVE",
        move: "rock",
        cpuMove: "paper",
      });
      state = completeRound(state);
    }

    expect(state.phase).toBe("match-over");
    expect(state.scores).toEqual({ p1: 0, p2: 3 });
    expect(getWinner(state)).toBe("p2");
    expect(getCurrentStreak(state.rounds)).toEqual({
      player: "p2",
      count: 3,
    });
  });

  it("rematch resets the match but keeps config", () => {
    let state = beginCpuMatch({ targetWins: 1, difficulty: "hard" });
    state = gameReducer(state, {
      type: "CHOOSE_MOVE",
      move: "rock",
      cpuMove: "scissors",
    });
    state = completeRound(state);
    expect(state.phase).toBe("match-over");

    state = gameReducer(state, { type: "REMATCH" });
    expect(state.phase).toBe("choosing");
    expect(state.config.difficulty).toBe("hard");
    expect(state.scores).toEqual({ p1: 0, p2: 0 });
    expect(state.rounds).toEqual([]);
    expect(state.reveal).toBeNull();
    expect(state.currentTurn).toBe(1);
  });

  it("change mode returns to a clean mode-select state", () => {
    let state = beginCpuMatch({ targetWins: 1 });
    state = gameReducer(state, {
      type: "CHOOSE_MOVE",
      move: "rock",
      cpuMove: "scissors",
    });
    state = completeRound(state);
    state = gameReducer(state, { type: "CHANGE_MODE" });
    expect(state).toEqual(createInitialState());
  });

  it("ignores actions that are invalid for the current phase", () => {
    const initial = createInitialState();
    const invalidActions: GameAction[] = [
      { type: "CHOOSE_MOVE", move: "rock", cpuMove: "paper" },
      { type: "ACK_HANDOFF" },
      { type: "REVEAL_COMPLETE" },
      { type: "NEXT_ROUND" },
      { type: "REMATCH" },
    ];
    for (const action of invalidActions) {
      expect(gameReducer(initial, action)).toBe(initial);
    }

    const cpuChoosing = beginCpuMatch();
    expect(
      gameReducer(cpuChoosing, { type: "CHOOSE_MOVE", move: "rock" }),
    ).toBe(cpuChoosing);
  });
});

describe("friend mode reducer", () => {
  it("holds P1's pick privately through handoff and reveals after P2 picks", () => {
    let state = beginFriendMatch({ targetWins: 3 });
    expect(state.currentTurn).toBe(1);

    state = gameReducer(state, { type: "CHOOSE_MOVE", move: "rock" });
    expect(state.phase).toBe("handoff");
    expect(state.pendingP1Move).toBe("rock");
    expect(state.reveal).toBeNull();
    expect(state.currentTurn).toBe(2);

    // Can't pick again while in handoff.
    expect(
      gameReducer(state, { type: "CHOOSE_MOVE", move: "paper" }),
    ).toBe(state);

    state = gameReducer(state, { type: "ACK_HANDOFF" });
    expect(state.phase).toBe("choosing");
    expect(state.currentTurn).toBe(2);
    expect(state.pendingP1Move).toBe("rock");
    expect(state.reveal).toBeNull();

    state = gameReducer(state, { type: "CHOOSE_MOVE", move: "scissors" });
    expect(state.phase).toBe("revealing");
    expect(state.pendingP1Move).toBeNull();
    expect(state.reveal).toEqual({
      p1: "rock",
      p2: "scissors",
      outcomeForP1: "win",
    });

    state = gameReducer(state, { type: "REVEAL_COMPLETE" });
    expect(state.phase).toBe("round-result");
    expect(state.scores).toEqual({ p1: 1, p2: 0 });

    state = gameReducer(state, { type: "NEXT_ROUND" });
    expect(state.phase).toBe("choosing");
    expect(state.currentTurn).toBe(1);
    expect(state.pendingP1Move).toBeNull();
    expect(state.reveal).toBeNull();
  });

  it("supports P2 winning rounds and getting the match", () => {
    let state = beginFriendMatch({ targetWins: 1 });
    state = gameReducer(state, { type: "CHOOSE_MOVE", move: "rock" });
    state = gameReducer(state, { type: "ACK_HANDOFF" });
    state = gameReducer(state, { type: "CHOOSE_MOVE", move: "paper" });
    state = gameReducer(state, { type: "REVEAL_COMPLETE" });
    expect(state.reveal?.outcomeForP1).toBe("lose");
    expect(state.scores).toEqual({ p1: 0, p2: 1 });
    expect(getWinner(state)).toBe("p2");
    state = gameReducer(state, { type: "NEXT_ROUND" });
    expect(state.phase).toBe("match-over");
  });

  it("cannot acknowledge handoff without a pending pick", () => {
    const choosing = beginFriendMatch();
    expect(gameReducer(choosing, { type: "ACK_HANDOFF" })).toBe(choosing);
  });
});

describe("getCurrentStreak", () => {
  it("resets on draw and ignores earlier streaks", () => {
    const rounds = [
      { round: 1, p1: "rock" as const, p2: "paper" as const, outcomeForP1: "lose" as const },
      { round: 2, p1: "rock" as const, p2: "scissors" as const, outcomeForP1: "win" as const },
      { round: 3, p1: "rock" as const, p2: "scissors" as const, outcomeForP1: "win" as const },
      { round: 4, p1: "paper" as const, p2: "paper" as const, outcomeForP1: "draw" as const },
    ];
    expect(getCurrentStreak(rounds)).toEqual({ player: null, count: 0 });
    expect(getCurrentStreak(rounds.slice(0, 3))).toEqual({
      player: "p1",
      count: 2,
    });
    expect(getCurrentStreak([])).toEqual({ player: null, count: 0 });
  });
});
