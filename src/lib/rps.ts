export type Move = "rock" | "paper" | "scissors";
export type Outcome = "win" | "lose" | "draw";
export type Difficulty = "easy" | "medium" | "hard";
export type MatchMode = "cpu" | "friend";
export type TargetWins = 1 | 3 | 5;

export const MOVES = ["rock", "paper", "scissors"] as const satisfies readonly Move[];

export interface MoveMeta {
  readonly id: Move;
  readonly label: string;
  readonly accent: string;
  readonly keyHint: string;
}

export const MOVE_META: Record<Move, MoveMeta> = {
  rock: { id: "rock", label: "Rock", accent: "var(--color-arena-rock)", keyHint: "R" },
  paper: { id: "paper", label: "Paper", accent: "var(--color-arena-paper)", keyHint: "P" },
  scissors: { id: "scissors", label: "Scissors", accent: "var(--color-arena-scissors)", keyHint: "S" },
};

/** Move that the key beats. */
export const BEATS: Record<Move, Move> = {
  rock: "scissors",
  paper: "rock",
  scissors: "paper",
};

/** Move that beats the key. */
export const COUNTERS: Record<Move, Move> = {
  rock: "paper",
  paper: "scissors",
  scissors: "rock",
};

export function getRoundOutcome(p1: Move, p2: Move): Outcome {
  if (p1 === p2) return "draw";
  return BEATS[p1] === p2 ? "win" : "lose";
}

export type RandomSource = () => number;

function randomMove(rng: RandomSource): Move {
  const raw = Math.floor(rng() * MOVES.length);
  const index = Math.min(MOVES.length - 1, Math.max(0, raw));
  return MOVES[index];
}

function mostFrequent(moves: readonly Move[]): Move | null {
  if (moves.length === 0) return null;
  const counts: Record<Move, number> = { rock: 0, paper: 0, scissors: 0 };
  for (const move of moves) counts[move] += 1;
  let best: Move = MOVES[0];
  for (const move of MOVES) {
    if (counts[move] > counts[best]) best = move;
  }
  return best;
}

function predictNextMove(history: readonly Move[]): Move | null {
  if (history.length === 0) return null;
  const recent = history.slice(-8);
  const last = recent[recent.length - 1];

  // Markov-style: what did the player pick after `last` earlier in the match?
  const transitions: Record<Move, number> = { rock: 0, paper: 0, scissors: 0 };
  let transitionTotal = 0;
  for (let index = 1; index < recent.length; index += 1) {
    if (recent[index - 1] === last) {
      transitions[recent[index]] += 1;
      transitionTotal += 1;
    }
  }
  if (transitionTotal > 0) {
    let best: Move = MOVES[0];
    for (const move of MOVES) {
      if (transitions[move] > transitions[best]) best = move;
    }
    return best;
  }

  return mostFrequent(recent);
}

/**
 * Pick the CPU's move for the next round.
 * - easy: uniform random
 * - medium: punishes obvious streaks, otherwise mostly random
 * - hard: predicts the player's next move from their history and counters it
 */
export function cpuChooseMove(
  difficulty: Difficulty,
  playerHistory: readonly Move[],
  rng: RandomSource = Math.random,
): Move {
  if (difficulty === "easy") return randomMove(rng);

  const history = playerHistory.slice(-8);

  if (difficulty === "medium") {
    const lastThree = history.slice(-3);
    if (lastThree.length === 3 && lastThree.every((move) => move === lastThree[0])) {
      return COUNTERS[lastThree[0]];
    }
    const last = history[history.length - 1];
    if (last && rng() < 0.35) return COUNTERS[last];
    return randomMove(rng);
  }

  const prediction = predictNextMove(history);
  if (prediction && rng() < 0.8) return COUNTERS[prediction];
  return randomMove(rng);
}
