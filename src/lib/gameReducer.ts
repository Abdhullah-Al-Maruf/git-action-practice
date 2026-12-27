import type { Difficulty, MatchMode, Move, Outcome, TargetWins } from "./rps";
import { getRoundOutcome } from "./rps";

export type GamePhase =
  | "mode-select"
  | "setup"
  | "choosing"
  | "handoff"
  | "revealing"
  | "round-result"
  | "match-over";

export interface MatchConfig {
  mode: MatchMode;
  targetWins: TargetWins;
  difficulty: Difficulty;
  player1Name: string;
  player2Name: string;
}

export interface RoundRecord {
  round: number;
  p1: Move;
  p2: Move;
  outcomeForP1: Outcome;
}

export interface RevealData {
  p1: Move;
  p2: Move;
  outcomeForP1: Outcome;
}

export interface GameState {
  phase: GamePhase;
  config: MatchConfig;
  scores: Record<"p1" | "p2", number>;
  rounds: RoundRecord[];
  lastOutcome: Outcome | null;
  /** Friend mode only: P1's pick while P2 has not chosen yet. Must never be rendered before reveal. */
  pendingP1Move: Move | null;
  currentTurn: 1 | 2;
  reveal: RevealData | null;
}

export const TARGET_WINS_OPTIONS: readonly TargetWins[] = [1, 3, 5];
export const DIFFICULTIES: readonly Difficulty[] = ["easy", "medium", "hard"];

export const DEFAULT_CONFIG: MatchConfig = {
  mode: "cpu",
  targetWins: 3,
  difficulty: "medium",
  player1Name: "You",
  player2Name: "CPU",
};

export function configForMode(mode: MatchMode): MatchConfig {
  if (mode === "friend") {
    return {
      mode: "friend",
      targetWins: 3,
      difficulty: "medium",
      player1Name: "Player 1",
      player2Name: "Player 2",
    };
  }
  return { ...DEFAULT_CONFIG };
}

function cleanName(value: string, fallback: string): string {
  const trimmed = value.trim().slice(0, 18);
  return trimmed.length > 0 ? trimmed : fallback;
}

export function normalizeConfig(input: MatchConfig): MatchConfig {
  const mode: MatchMode = input.mode === "friend" ? "friend" : "cpu";
  const targetWins: TargetWins = TARGET_WINS_OPTIONS.includes(input.targetWins)
    ? input.targetWins
    : 3;
  const difficulty: Difficulty = DIFFICULTIES.includes(input.difficulty)
    ? input.difficulty
    : "medium";

  return {
    mode,
    targetWins,
    difficulty,
    player1Name: cleanName(input.player1Name, mode === "cpu" ? "You" : "Player 1"),
    player2Name:
      mode === "cpu" ? "CPU" : cleanName(input.player2Name, "Player 2"),
  };
}

export function createInitialState(): GameState {
  return {
    phase: "mode-select",
    config: configForMode("cpu"),
    scores: { p1: 0, p2: 0 },
    rounds: [],
    lastOutcome: null,
    pendingP1Move: null,
    currentTurn: 1,
    reveal: null,
  };
}

export function isMatchDecided(state: GameState): boolean {
  const { targetWins } = state.config;
  return state.scores.p1 >= targetWins || state.scores.p2 >= targetWins;
}

export function getWinner(state: GameState): "p1" | "p2" | null {
  if (!isMatchDecided(state)) return null;
  return state.scores.p1 > state.scores.p2 ? "p1" : "p2";
}

export function getDisplayRoundNumber(state: GameState): number {
  if (
    state.phase === "choosing" ||
    state.phase === "handoff" ||
    state.phase === "revealing"
  ) {
    return state.rounds.length + 1;
  }
  return Math.max(1, state.rounds.length);
}

export interface StreakInfo {
  player: "p1" | "p2" | null;
  count: number;
}

export function getCurrentStreak(rounds: readonly RoundRecord[]): StreakInfo {
  if (rounds.length === 0) return { player: null, count: 0 };
  const last = rounds[rounds.length - 1];
  if (last.outcomeForP1 === "draw") return { player: null, count: 0 };

  const player = last.outcomeForP1 === "win" ? "p1" : "p2";
  let count = 0;
  for (let index = rounds.length - 1; index >= 0; index -= 1) {
    const outcome = rounds[index].outcomeForP1;
    const won = player === "p1" ? outcome === "win" : outcome === "lose";
    if (!won) break;
    count += 1;
  }
  return { player, count };
}

export type GameAction =
  | { type: "SELECT_MODE"; mode: MatchMode }
  | { type: "START_MATCH"; config: MatchConfig }
  | { type: "BACK_TO_MODE_SELECT" }
  | { type: "CHOOSE_MOVE"; move: Move; cpuMove?: Move }
  | { type: "ACK_HANDOFF" }
  | { type: "REVEAL_COMPLETE" }
  | { type: "NEXT_ROUND" }
  | { type: "REMATCH" }
  | { type: "CHANGE_MODE" };

function beginMatch(state: GameState, config: MatchConfig): GameState {
  return {
    ...state,
    phase: "choosing",
    config,
    scores: { p1: 0, p2: 0 },
    rounds: [],
    lastOutcome: null,
    pendingP1Move: null,
    currentTurn: 1,
    reveal: null,
  };
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case "SELECT_MODE": {
      if (state.phase !== "mode-select") return state;
      return {
        ...state,
        phase: "setup",
        config: configForMode(action.mode),
      };
    }

    case "START_MATCH": {
      if (state.phase !== "setup") return state;
      return beginMatch(state, normalizeConfig(action.config));
    }

    case "BACK_TO_MODE_SELECT": {
      return {
        ...createInitialState(),
        config: configForMode(state.config.mode),
      };
    }

    case "CHOOSE_MOVE": {
      if (state.phase !== "choosing") return state;

      if (state.config.mode === "cpu") {
        if (!action.cpuMove) return state;
        const outcomeForP1 = getRoundOutcome(action.move, action.cpuMove);
        return {
          ...state,
          phase: "revealing",
          reveal: { p1: action.move, p2: action.cpuMove, outcomeForP1 },
        };
      }

      // Friend mode: first pick is stored privately and the device is handed over.
      if (state.currentTurn === 1) {
        if (state.pendingP1Move !== null) return state;
        return {
          ...state,
          phase: "handoff",
          pendingP1Move: action.move,
          currentTurn: 2,
        };
      }

      if (state.pendingP1Move === null) return state;
      const outcomeForP1 = getRoundOutcome(state.pendingP1Move, action.move);
      return {
        ...state,
        phase: "revealing",
        reveal: { p1: state.pendingP1Move, p2: action.move, outcomeForP1 },
        pendingP1Move: null,
      };
    }

    case "ACK_HANDOFF": {
      if (state.phase !== "handoff" || state.pendingP1Move === null) return state;
      return { ...state, phase: "choosing", currentTurn: 2 };
    }

    case "REVEAL_COMPLETE": {
      if (state.phase !== "revealing" || !state.reveal) return state;
      const record: RoundRecord = {
        round: state.rounds.length + 1,
        p1: state.reveal.p1,
        p2: state.reveal.p2,
        outcomeForP1: state.reveal.outcomeForP1,
      };
      const scores = { ...state.scores };
      if (record.outcomeForP1 === "win") scores.p1 += 1;
      else if (record.outcomeForP1 === "lose") scores.p2 += 1;

      return {
        ...state,
        phase: "round-result",
        rounds: [...state.rounds, record],
        scores,
        lastOutcome: record.outcomeForP1,
      };
    }

    case "NEXT_ROUND": {
      if (state.phase !== "round-result") return state;
      if (isMatchDecided(state)) {
        return {
          ...state,
          phase: "match-over",
          reveal: null,
          pendingP1Move: null,
          currentTurn: 1,
        };
      }
      return {
        ...state,
        phase: "choosing",
        reveal: null,
        lastOutcome: null,
        pendingP1Move: null,
        currentTurn: 1,
      };
    }

    case "REMATCH": {
      if (state.phase !== "match-over") return state;
      return beginMatch(state, state.config);
    }

    case "CHANGE_MODE": {
      return createInitialState();
    }

    default:
      return state;
  }
}
