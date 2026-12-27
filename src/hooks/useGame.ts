"use client";

import { useEffect, useReducer } from "react";
import {
  createInitialState,
  gameReducer,
  isMatchDecided,
} from "@/lib/gameReducer";
import type { MatchConfig } from "@/lib/gameReducer";
import { cpuChooseMove } from "@/lib/rps";
import type { MatchMode, Move } from "@/lib/rps";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

const REVEAL_DELAY_MS = 1300;
const REDUCED_REVEAL_DELAY_MS = 250;

export function useGame() {
  const [state, dispatch] = useReducer(
    gameReducer,
    undefined,
    createInitialState,
  );
  const reducedMotion = usePrefersReducedMotion();

  // Hold the show-down beat before committing the round and revealing the outcome.
  useEffect(() => {
    if (state.phase !== "revealing") return;
    const delay = reducedMotion ? REDUCED_REVEAL_DELAY_MS : REVEAL_DELAY_MS;
    const timer = window.setTimeout(() => {
      dispatch({ type: "REVEAL_COMPLETE" });
    }, delay);
    return () => window.clearTimeout(timer);
  }, [state.phase, reducedMotion]);

  const selectMode = (mode: MatchMode) => {
    dispatch({ type: "SELECT_MODE", mode });
  };

  const startMatch = (config: MatchConfig) => {
    dispatch({ type: "START_MATCH", config });
  };

  const backToModeSelect = () => {
    dispatch({ type: "BACK_TO_MODE_SELECT" });
  };

  const chooseMove = (move: Move) => {
    if (state.phase !== "choosing") return;
    if (state.config.mode === "cpu") {
      const history = state.rounds.map((round) => round.p1);
      const cpuMove = cpuChooseMove(state.config.difficulty, history);
      dispatch({ type: "CHOOSE_MOVE", move, cpuMove });
      return;
    }
    dispatch({ type: "CHOOSE_MOVE", move });
  };

  const ackHandoff = () => {
    dispatch({ type: "ACK_HANDOFF" });
  };

  const nextRound = () => {
    dispatch({ type: "NEXT_ROUND" });
  };

  const rematch = () => {
    dispatch({ type: "REMATCH" });
  };

  const changeMode = () => {
    dispatch({ type: "CHANGE_MODE" });
  };

  return {
    state,
    matchDecided: isMatchDecided(state),
    actions: {
      selectMode,
      startMatch,
      backToModeSelect,
      chooseMove,
      ackHandoff,
      nextRound,
      rematch,
      changeMode,
    },
  };
}
