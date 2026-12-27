"use client";

import { useEffect } from "react";
import type { CSSProperties } from "react";
import { Kbd } from "@heroui/react";
import { MOVES, MOVE_META } from "@/lib/rps";
import type { Move } from "@/lib/rps";
import { GestureIcon } from "../ui/GestureIcon";

const KEY_TO_MOVE: Record<string, Move> = {
  "1": "rock",
  r: "rock",
  "2": "paper",
  p: "paper",
  "3": "scissors",
  s: "scissors",
};

interface ChoicePickerProps {
  onSelect: (move: Move) => void;
  disabled?: boolean;
}

export function ChoicePicker({ onSelect, disabled = false }: ChoicePickerProps) {
  useEffect(() => {
    if (disabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
      if (document.querySelector('[role="dialog"], [role="alertdialog"]')) return;

      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      const move = KEY_TO_MOVE[event.key.toLowerCase()];
      if (!move) return;
      event.preventDefault();
      onSelect(move);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [disabled, onSelect]);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
        {MOVES.map((move) => {
          const meta = MOVE_META[move];
          return (
            <button
              key={move}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(move)}
              className="choice-card group min-h-[8.5rem] rounded-[1.5rem] p-3 sm:min-h-[13rem] sm:rounded-[1.75rem] sm:p-6"
              style={{ "--gesture": meta.accent } as CSSProperties}
              aria-label={`Choose ${meta.label}`}
            >
              <span className="choice-card__glow" aria-hidden="true" />
              <GestureIcon
                move={move}
                className="relative size-11 transition-transform duration-200 group-hover:scale-110 group-active:scale-95 sm:size-20"
                style={{ color: meta.accent }}
              />
              <span className="relative text-sm font-semibold tracking-tight sm:text-xl">
                {meta.label}
              </span>
              <span className="relative hidden items-center gap-1 text-[0.65rem] text-muted sm:flex">
                Press{" "}
                <Kbd>
                  <Kbd.Content>{meta.keyHint}</Kbd.Content>
                </Kbd>
              </span>
            </button>
          );
        })}
      </div>

      <p className="text-center text-xs leading-relaxed text-muted">
        Pick with a tap, click, or press{" "}
        <span className="inline-flex items-center gap-1 align-middle">
          <Kbd>
            <Kbd.Content>1</Kbd.Content>
          </Kbd>
          <Kbd>
            <Kbd.Content>2</Kbd.Content>
          </Kbd>
          <Kbd>
            <Kbd.Content>3</Kbd.Content>
          </Kbd>
        </span>{" "}
        / <span className="font-mono">R P S</span> on your keyboard.
      </p>
    </div>
  );
}
