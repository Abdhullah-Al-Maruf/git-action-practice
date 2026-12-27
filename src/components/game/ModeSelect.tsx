"use client";

import type { CSSProperties, ReactNode } from "react";
import { Button, Card, Chip } from "@heroui/react";
import { MOVES, MOVE_META } from "@/lib/rps";
import type { MatchMode } from "@/lib/rps";
import { ArrowRightIcon, BotIcon, UsersIcon } from "../ui/icons";
import { GestureIcon } from "../ui/GestureIcon";

interface ModeSelectProps {
  onSelectMode: (mode: MatchMode) => void;
}

interface ModeCardProps {
  accent: string;
  title: string;
  tagline: string;
  description: string;
  bullets: readonly string[];
  cta: string;
  icon: ReactNode;
  buttonVariant: "primary" | "secondary";
  onPress: () => void;
}

function ModeCard({
  accent,
  title,
  tagline,
  description,
  bullets,
  cta,
  icon,
  buttonVariant,
  onPress,
}: ModeCardProps) {
  return (
    <Card
      className="mode-card glass-panel gap-5 p-6 sm:p-7"
      style={{ "--mode-accent": accent } as CSSProperties}
    >
      <Card.Header className="gap-3">
        <div className="mode-card__icon">{icon}</div>
        <div className="flex flex-wrap items-center gap-2">
          <Card.Title className="text-2xl font-semibold tracking-tight">
            {title}
          </Card.Title>
          <Chip size="sm" variant="soft" color="default">
            {tagline}
          </Chip>
        </div>
        <Card.Description className="text-sm leading-relaxed text-muted sm:text-base">
          {description}
        </Card.Description>
      </Card.Header>
      <Card.Content>
        <ul className="flex flex-col gap-2 text-sm text-foreground/80">
          {bullets.map((bullet) => (
            <li key={bullet} className="flex items-start gap-2">
              <span
                className="mt-1.5 size-1.5 shrink-0 rounded-full"
                style={{ backgroundColor: accent }}
              />
              <span>{bullet}</span>
            </li>
          ))}
        </ul>
      </Card.Content>
      <Card.Footer className="mt-1">
        <Button
          className="w-full gap-2"
          size="lg"
          variant={buttonVariant}
          onPress={onPress}
        >
          {cta}
          <ArrowRightIcon className="size-4" />
        </Button>
      </Card.Footer>
    </Card>
  );
}

export function ModeSelect({ onSelectMode }: ModeSelectProps) {
  return (
    <div className="animate-rise mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center gap-8 py-4 sm:gap-10 sm:py-8">
      <div className="mx-auto flex max-w-2xl flex-col items-center gap-4 text-center">
        <div className="flex items-center gap-2.5" aria-hidden="true">
          {MOVES.map((move, index) => (
            <span
              key={move}
              className="gesture-medallion"
              style={
                {
                  "--gesture": MOVE_META[move].accent,
                  animationDelay: `${index * -0.9}s`,
                } as CSSProperties
              }
            >
              <GestureIcon move={move} className="size-7" />
            </span>
          ))}
        </div>

        <Chip color="accent" variant="soft" size="sm">
          Classic hand game · Reimagined
        </Chip>

        <h1 className="text-balance text-4xl font-semibold tracking-tight sm:text-6xl">
          Rock<span className="text-arena-rock">.</span> Paper
          <span className="text-arena-paper">.</span> Scissors
          <span className="text-arena-scissors">.</span>
        </h1>

        <p className="max-w-xl text-pretty text-base leading-relaxed text-muted sm:text-lg">
          Best-of series, hidden picks, and a little bit of mind games. Pick
          your challenger and throw down.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 sm:gap-6">
        <ModeCard
          accent="var(--color-arena-paper)"
          title="VS Computer"
          tagline="Solo"
          description="Face an adaptive CPU that learns your habits — or take it easy and just play."
          bullets={[
            "Three difficulty levels: Easy, Medium, Hard",
            "Quick show-down reveal every round",
            "First to 1, 3, or 5 wins",
          ]}
          cta="Play vs Computer"
          icon={<BotIcon className="size-6" />}
          buttonVariant="primary"
          onPress={() => onSelectMode("cpu")}
        />
        <ModeCard
          accent="var(--color-arena-scissors)"
          title="VS Friend"
          tagline="Pass & play"
          description="One device, two players. Lock in your pick, pass the screen, and hope you read them right."
          bullets={[
            "Private handoff screen keeps picks hidden",
            "Custom player names",
            "Same-device, zero setup",
          ]}
          cta="Play with a friend"
          icon={<UsersIcon className="size-6" />}
          buttonVariant="secondary"
          onPress={() => onSelectMode("friend")}
        />
      </div>
    </div>
  );
}
