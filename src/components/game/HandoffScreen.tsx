"use client";

import { Button } from "@heroui/react";
import { ArrowRightIcon, LockIcon } from "../ui/icons";

interface HandoffScreenProps {
  previousPlayerName: string;
  nextPlayerName: string;
  onContinue: () => void;
}

export function HandoffScreen({
  previousPlayerName,
  nextPlayerName,
  onContinue,
}: HandoffScreenProps) {
  return (
    <div
      className="animate-rise flex flex-col items-center gap-6 py-6 text-center"
      role="group"
      aria-label="Pass the device"
    >
      <div className="handoff-icon">
        <LockIcon className="size-8" />
      </div>

      <div className="flex flex-col gap-2">
        <p className="font-mono text-[0.65rem] uppercase tracking-[0.3em] text-arena-paper">
          Pass &amp; play
        </p>
        <h2 className="text-balance text-2xl font-semibold tracking-tight sm:text-3xl">
          Pass the device to {nextPlayerName}
        </h2>
        <p className="mx-auto max-w-sm text-sm leading-relaxed text-muted">
          Make sure {previousPlayerName} isn&apos;t peeking — {nextPlayerName}
          &apos;s pick stays hidden until the big reveal.
        </p>
      </div>

      <Button size="lg" className="w-full max-w-xs gap-2" onPress={onContinue}>
        I&apos;m {nextPlayerName} — ready
        <ArrowRightIcon className="size-4" />
      </Button>

      <p className="text-xs text-muted">No peeking. Honor system.</p>
    </div>
  );
}
