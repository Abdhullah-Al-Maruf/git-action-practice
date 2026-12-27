import { describe, expect, it } from "vitest";
import {
  BEATS,
  COUNTERS,
  MOVES,
  MOVE_META,
  cpuChooseMove,
  getRoundOutcome,
} from "./rps";
import type { Move } from "./rps";

function validMoves(): Move[] {
  return [...MOVES];
}

describe("MOVES metadata", () => {
  it("has metadata for every move", () => {
    for (const move of validMoves()) {
      expect(MOVE_META[move].id).toBe(move);
      expect(MOVE_META[move].label.length).toBeGreaterThan(0);
      expect(MOVE_META[move].accent).toContain("arena");
    }
  });

  it("beats and counters are consistent", () => {
    for (const move of validMoves()) {
      expect(COUNTERS[BEATS[move]]).toBe(move);
      expect(BEATS[COUNTERS[move]]).toBe(move);
    }
  });
});

describe("getRoundOutcome", () => {
  it("returns draw for identical moves", () => {
    for (const move of validMoves()) {
      expect(getRoundOutcome(move, move)).toBe("draw");
    }
  });

  it("covers all nine matchups", () => {
    const expected: Array<[Move, Move, "win" | "lose" | "draw"]> = [
      ["rock", "rock", "draw"],
      ["rock", "paper", "lose"],
      ["rock", "scissors", "win"],
      ["paper", "rock", "win"],
      ["paper", "paper", "draw"],
      ["paper", "scissors", "lose"],
      ["scissors", "rock", "lose"],
      ["scissors", "paper", "win"],
      ["scissors", "scissors", "draw"],
    ];
    for (const [p1, p2, outcome] of expected) {
      expect(getRoundOutcome(p1, p2)).toBe(outcome);
    }
  });
});

describe("cpuChooseMove", () => {
  it("always returns a valid move for every difficulty", () => {
    const history: Move[] = ["rock", "paper", "scissors", "rock", "scissors"];
    for (const difficulty of ["easy", "medium", "hard"] as const) {
      for (const r of [0, 0.25, 0.6, 0.99]) {
        expect(MOVES).toContain(
          cpuChooseMove(difficulty, history, () => r),
        );
      }
    }
  });

  it("easy difficulty stays random with an empty history", () => {
    expect(cpuChooseMove("easy", [], () => 0)).toBe("rock");
    expect(cpuChooseMove("easy", [], () => 0.4)).toBe("paper");
    expect(cpuChooseMove("easy", [], () => 0.9)).toBe("scissors");
  });

  it("medium difficulty counters a three-move streak", () => {
    expect(cpuChooseMove("medium", ["rock", "rock", "rock"], () => 0.99)).toBe(
      "paper",
    );
    expect(
      cpuChooseMove("medium", ["paper", "paper", "paper"], () => 0.99),
    ).toBe("scissors");
    expect(
      cpuChooseMove("medium", ["scissors", "scissors", "scissors"], () => 0.99),
    ).toBe("rock");
  });

  it("hard difficulty counters the player's markov prediction", () => {
    // After paper, the player always went rock in this history.
    const history: Move[] = ["rock", "paper", "rock", "paper"];
    expect(cpuChooseMove("hard", history, () => 0)).toBe("paper");
  });

  it("hard difficulty falls back to randomness when rng roll misses", () => {
    const history: Move[] = ["rock", "paper", "rock", "paper"];
    expect(cpuChooseMove("hard", history, () => 0.99)).toBe("scissors");
  });
});
