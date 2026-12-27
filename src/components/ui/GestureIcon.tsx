import type { SVGProps } from "react";
import type { Move } from "@/lib/rps";

interface GestureIconProps extends Omit<SVGProps<SVGSVGElement>, "children"> {
  move: Move;
}

export function GestureIcon({ move, ...props }: GestureIconProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {move === "rock" && (
        <>
          <path d="M19.5 44.5c-3.4-3-4.6-8.2-2.3-12.1 1.2-2 3.2-3.1 5.3-3.2.3-2.9 2.1-5.5 4.9-6.5 2.4-2.6 6.6-3 9.4-.8 3.2-1.2 7.1.7 8 4 4.1 0 7.7 2.8 8.4 6.8.5 3-.4 6-2.3 8.2l-.6 6.8c-.3 3.4-3.1 6-6.5 6H28.6c-3.5 0-6.7-2-8.1-5.2" />
          <path d="M28.6 28.5c2.1.7 4 1.7 5.7 3.1M37 24.3c1.7.8 3.2 1.9 4.5 3.2M45.5 25.9c1.3.9 2.4 2 3.2 3.2M26 43.2c5.1 2.8 12.2 2.9 18 .6" />
        </>
      )}
      {move === "paper" && (
        <>
          <path d="M22 52c-3.5-4-7.5-8.6-10.5-12.1-1.8-2.1-1.6-5 .6-6.5 2-1.4 4.6-.9 6.1 1l4.8 5.6V16c0-2 1.6-3.6 3.6-3.6S30.2 14 30.2 16v13-18c0-2 1.6-3.6 3.6-3.6S37.4 9 37.4 11v18-15c0-2 1.6-3.6 3.6-3.6S44.6 12 44.6 14v15-10c0-2 1.6-3.6 3.6-3.6S51.8 17 51.8 19v22.4c0 6.6-5.4 12-12 12H34c-5 0-9.4-2.4-12-6.4Z" />
          <path d="M31.5 32v9M38.7 28v11M45.9 33v7M25 42c4.5 5 11 7.5 18 7.2" />
        </>
      )}
      {move === "scissors" && (
        <>
          <circle cx="17" cy="46" r="7.5" />
          <circle cx="47" cy="46" r="7.5" />
          <path d="M22.5 40.5 48 10M41.5 40.5 16 10" />
          <circle cx="32" cy="25" r="1.6" fill="currentColor" stroke="none" />
        </>
      )}
    </svg>
  );
}
