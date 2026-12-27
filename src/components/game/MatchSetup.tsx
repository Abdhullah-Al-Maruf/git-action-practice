"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import {
  Button,
  Card,
  Chip,
  Input,
  Label,
  ToggleButton,
  ToggleButtonGroup,
} from "@heroui/react";
import type { MatchConfig } from "@/lib/gameReducer";
import { TARGET_WINS_OPTIONS } from "@/lib/gameReducer";
import type { Difficulty, TargetWins } from "@/lib/rps";
import { ArrowLeftIcon, ArrowRightIcon } from "../ui/icons";

const DIFFICULTY_HINT: Record<Difficulty, string> = {
  easy: "Pure random — perfect for warming up or playing with kids.",
  medium: "Punishes repeating the same move three times in a row.",
  hard: "Reads your patterns and tries to counter your next move.",
};

interface MatchSetupProps {
  config: MatchConfig;
  onStart: (config: MatchConfig) => void;
  onBack: () => void;
}

export function MatchSetup({ config, onStart, onBack }: MatchSetupProps) {
  const isCpu = config.mode === "cpu";
  const [player1Name, setPlayer1Name] = useState(config.player1Name);
  const [player2Name, setPlayer2Name] = useState(config.player2Name);
  const [targetWins, setTargetWins] = useState<TargetWins>(config.targetWins);
  const [difficulty, setDifficulty] = useState<Difficulty>(config.difficulty);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onStart({
      mode: config.mode,
      targetWins,
      difficulty,
      player1Name,
      player2Name,
    });
  };

  return (
    <div className="animate-rise mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-4 py-4">
      <div className="flex items-center justify-between gap-3">
        <Button
          variant="ghost"
          size="sm"
          className="gap-1.5"
          onPress={onBack}
        >
          <ArrowLeftIcon className="size-4" />
          Back
        </Button>
        <Chip color="accent" variant="soft" size="sm">
          {isCpu ? "VS Computer" : "Pass & play"}
        </Chip>
      </div>

      <Card className="glass-panel gap-6 p-6 sm:p-8">
        <Card.Header className="gap-2">
          <Card.Title className="text-3xl font-semibold tracking-tight sm:text-4xl">
            {isCpu ? "Step into the arena" : "Set up your duel"}
          </Card.Title>
          <Card.Description className="text-sm leading-relaxed text-muted sm:text-base">
            {isCpu
              ? "Choose your pace and how sharp the CPU should be."
              : "Add names, pick a match length, then pass the device back and forth."}
          </Card.Description>
        </Card.Header>

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <div
            className={`grid gap-4 ${isCpu ? "" : "sm:grid-cols-2"}`}
          >
            <div className="flex flex-col gap-2">
              <Label htmlFor="setup-player-1">
                {isCpu ? "Your name" : "Player 1 name"}
              </Label>
              <Input
                id="setup-player-1"
                className="w-full"
                fullWidth
                maxLength={18}
                placeholder={isCpu ? "You" : "Player 1"}
                value={player1Name}
                onChange={(event) => setPlayer1Name(event.target.value)}
                variant="secondary"
              />
            </div>
            {!isCpu && (
              <div className="flex flex-col gap-2">
                <Label htmlFor="setup-player-2">Player 2 name</Label>
                <Input
                  id="setup-player-2"
                  className="w-full"
                  fullWidth
                  maxLength={18}
                  placeholder="Player 2"
                  value={player2Name}
                  onChange={(event) => setPlayer2Name(event.target.value)}
                  variant="secondary"
                />
              </div>
            )}
          </div>

          <div className="flex flex-col gap-2.5">
            <span className="text-sm font-medium text-foreground">
              Match length
            </span>
            <ToggleButtonGroup
              aria-label="Match length"
              className="w-full"
              fullWidth
              disallowEmptySelection
              selectionMode="single"
              selectedKeys={new Set([String(targetWins)])}
              onSelectionChange={(keys) => {
                const [key] = Array.from(keys);
                const value = Number(key);
                if (value === 1 || value === 3 || value === 5) {
                  setTargetWins(value);
                }
              }}
            >
              {TARGET_WINS_OPTIONS.map((option, index) => (
                <ToggleButton key={option} id={String(option)}>
                  {index > 0 && <ToggleButtonGroup.Separator />}
                  First to {option}
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
            <p className="text-xs leading-relaxed text-muted">
              First to {targetWins} round win{targetWins === 1 ? "" : "s"} takes
              the match. Draws replay the round without scoring.
            </p>
          </div>

          {isCpu && (
            <div className="flex flex-col gap-2.5">
              <span className="text-sm font-medium text-foreground">
                CPU difficulty
              </span>
              <ToggleButtonGroup
                aria-label="CPU difficulty"
                className="w-full"
                fullWidth
                disallowEmptySelection
                selectionMode="single"
                selectedKeys={new Set([difficulty])}
                onSelectionChange={(keys) => {
                  const [key] = Array.from(keys);
                  if (key === "easy" || key === "medium" || key === "hard") {
                    setDifficulty(key);
                  }
                }}
              >
                <ToggleButton id="easy">Easy</ToggleButton>
                <ToggleButton id="medium">
                  <ToggleButtonGroup.Separator />
                  Medium
                </ToggleButton>
                <ToggleButton id="hard">
                  <ToggleButtonGroup.Separator />
                  Hard
                </ToggleButton>
              </ToggleButtonGroup>
              <p className="text-xs leading-relaxed text-muted">
                {DIFFICULTY_HINT[difficulty]}
              </p>
            </div>
          )}

          <Button type="submit" size="lg" className="w-full gap-2">
            Start match
            <ArrowRightIcon className="size-4" />
          </Button>
        </form>
      </Card>
    </div>
  );
}
