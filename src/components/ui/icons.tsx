import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

function SvgIcon({ children, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  );
}

export function ArrowLeftIcon(props: IconProps) {
  return (
    <SvgIcon {...props}>
      <path d="M19 12H5M11 6l-6 6 6 6" />
    </SvgIcon>
  );
}

export function ArrowRightIcon(props: IconProps) {
  return (
    <SvgIcon {...props}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </SvgIcon>
  );
}

export function BotIcon(props: IconProps) {
  return (
    <SvgIcon {...props}>
      <rect x="4" y="8" width="16" height="11" rx="3.2" />
      <path d="M12 4v4M8.5 13.2h.01M15.5 13.2h.01M9 19l-1 2M15 19l1 2M1.5 13v2M22.5 13v2" />
    </SvgIcon>
  );
}

export function UsersIcon(props: IconProps) {
  return (
    <SvgIcon {...props}>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" />
      <path d="M16 5.4a3 3 0 0 1 0 5.8M17.6 14.4c2 .7 3.4 2.7 3.4 5.6" />
    </SvgIcon>
  );
}

export function BookOpenIcon(props: IconProps) {
  return (
    <SvgIcon {...props}>
      <path d="M12 6.5C10.2 5 7.8 4.5 5 4.5v13c2.8 0 5.2.5 7 2 1.8-1.5 4.2-2 7-2v-13c-2.8 0-5.2.5-7 2z" />
      <path d="M12 6.5v13" />
    </SvgIcon>
  );
}

export function LockIcon(props: IconProps) {
  return (
    <SvgIcon {...props}>
      <rect x="5" y="11" width="14" height="9" rx="2.5" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3M12 15v1.6" />
    </SvgIcon>
  );
}

export function TrophyIcon(props: IconProps) {
  return (
    <SvgIcon {...props}>
      <path d="M7 4h10v5a5 5 0 0 1-10 0V4z" />
      <path d="M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3M12 14v4M8.5 20h7M9.5 18h5v2h-5z" />
    </SvgIcon>
  );
}

export function FlameIcon(props: IconProps) {
  return (
    <SvgIcon {...props}>
      <path d="M12 21c3.3 0 6-2.4 6-5.7 0-3.2-2.3-4.7-3.2-7.8-1.8 1.8-2 3.6-1.9 5.1-1.1-.5-1.9-1.6-2.2-3C9 11.4 6 13.2 6 15.3 6 18.6 8.7 21 12 21z" />
      <path d="M12 18.3c1.2 0 2.1-.8 2.1-2 0-1-.8-1.6-1.3-2.6-.6.6-.8 1.3-.7 1.8-.5-.2-.8-.6-.9-1.1-.7.6-1.3 1.3-1.3 2 0 1.1.9 1.9 2.1 1.9z" />
    </SvgIcon>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <SvgIcon {...props}>
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </SvgIcon>
  );
}

export function XIcon(props: IconProps) {
  return (
    <SvgIcon {...props}>
      <path d="M6 6l12 12M18 6L6 18" />
    </SvgIcon>
  );
}

export function MinusIcon(props: IconProps) {
  return (
    <SvgIcon {...props}>
      <path d="M5 12h14" />
    </SvgIcon>
  );
}

export function RefreshIcon(props: IconProps) {
  return (
    <SvgIcon {...props}>
      <path d="M20 7v5h-5" />
      <path d="M4 17v-5h5" />
      <path d="M6.1 9a7 7 0 0 1 11.5-2.6L20 8.5M17.9 15A7 7 0 0 1 6.4 17.6L4 15.5" />
    </SvgIcon>
  );
}
