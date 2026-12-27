"use client";

import { useState } from "react";
import type { CSSProperties } from "react";
import { Button, Kbd, Modal } from "@heroui/react";
import { BEATS, MOVES, MOVE_META } from "@/lib/rps";
import { BookOpenIcon } from "../ui/icons";
import { GestureIcon } from "../ui/GestureIcon";

export function RulesModal() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button
        variant="secondary"
        size="sm"
        className="gap-1.5"
        onPress={() => setIsOpen(true)}
      >
        <BookOpenIcon className="size-4" />
        How to play
      </Button>

      <Modal.Backdrop isOpen={isOpen} onOpenChange={setIsOpen}>
        <Modal.Container>
          <Modal.Dialog className="glass-panel sm:max-w-[480px]">
            <Modal.CloseTrigger />
            <Modal.Header>
              <Modal.Icon className="bg-white/5 text-arena-paper">
                <BookOpenIcon className="size-5" />
              </Modal.Icon>
              <Modal.Heading>How to play</Modal.Heading>
            </Modal.Header>
            <Modal.Body className="flex flex-col gap-5 text-sm leading-relaxed text-muted">
              <p>
                Every round both sides pick a gesture. Rock crushes scissors,
                scissors cuts paper, and paper covers rock. Same gesture means a
                draw — replay the round, no score.
              </p>

              <div className="grid grid-cols-3 gap-2">
                {MOVES.map((move) => {
                  const meta = MOVE_META[move];
                  const beatsMeta = MOVE_META[BEATS[move]];
                  return (
                    <div
                      key={move}
                      className="rule-card"
                      style={
                        {
                          "--gesture": meta.accent,
                        } as CSSProperties
                      }
                    >
                      <GestureIcon move={move} className="size-7" />
                      <span className="text-sm font-semibold text-foreground">
                        {meta.label}
                      </span>
                      <span className="text-[0.7rem] text-muted">
                        beats {beatsMeta.label}
                      </span>
                    </div>
                  );
                })}
              </div>

              <ul className="flex list-disc flex-col gap-2 pl-5">
                <li>
                  <span className="font-medium text-foreground">
                    VS Computer:
                  </span>{" "}
                  pick a gesture and the CPU answers after a quick showdown.
                  Difficulty changes how well it reads your patterns.
                </li>
                <li>
                  <span className="font-medium text-foreground">
                    VS Friend:
                  </span>{" "}
                  Player 1 picks, passes the device over, then Player 2 picks.
                  Picks stay hidden until the reveal.
                </li>
                <li>
                  First player to the match target wins takes the series.
                  Rematches keep your settings.
                </li>
              </ul>

              <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-white/8 bg-white/[0.03] px-3 py-2.5 text-xs">
                <span className="font-medium text-foreground">Shortcuts:</span>
                <span className="inline-flex items-center gap-1">
                  <Kbd>
                    <Kbd.Content>1</Kbd.Content>
                  </Kbd>
                  <Kbd>
                    <Kbd.Content>R</Kbd.Content>
                  </Kbd>
                  Rock
                </span>
                <span className="inline-flex items-center gap-1">
                  <Kbd>
                    <Kbd.Content>2</Kbd.Content>
                  </Kbd>
                  <Kbd>
                    <Kbd.Content>P</Kbd.Content>
                  </Kbd>
                  Paper
                </span>
                <span className="inline-flex items-center gap-1">
                  <Kbd>
                    <Kbd.Content>3</Kbd.Content>
                  </Kbd>
                  <Kbd>
                    <Kbd.Content>S</Kbd.Content>
                  </Kbd>
                  Scissors
                </span>
              </div>
            </Modal.Body>
            <Modal.Footer>
              <Button slot="close" className="w-full">
                Got it
              </Button>
            </Modal.Footer>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </>
  );
}
