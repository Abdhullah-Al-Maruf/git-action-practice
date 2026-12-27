<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Project

Single Next.js 16 App Router app (React 19, TypeScript strict, Tailwind CSS v4, HeroUI v3). No workspaces, no test suite, no typecheck script.

## Commands

- `npm run dev` — dev server on http://localhost:3000 (also regenerates agent blocks above).
- `npm run build` / `npm run start` — production build and serve.
- `npm run lint` — ESLint via `eslint.config.mjs` (flat config, `eslint-config-next`).
- Typecheck: `npx next typegen && npx tsc --noEmit`. The direct `tsc` call fails on a fresh checkout because global route helpers like `LayoutProps<"/">` in `src/app/layout.tsx` are generated into `.next/types`.

## Repo-specific quirks

- Tailwind is configured through Turbopack, not PostCSS: `next.config.ts` loads `@tailwindcss/turbopack` for `*.css`. Keep `src/app/globals.css` importing `tailwindcss` first, then `@heroui/styles`.
- HeroUI is v3 (`@heroui/react`), not v2/NextUI: no provider wrapper, compound components (`Card.Header`, etc.), styles from `@heroui/styles`. Version-matched docs ship in `node_modules/@heroui/react/docs/` — start at `llms.txt` before using a component.
- `next.config.ts` enables `cacheComponents`, `partialPrefetching`, and `reactCompiler`; consult `node_modules/next/dist/docs/` (start at `llms.txt`) for current Next.js 16 APIs.
- All app code lives under `src/app`; import alias `@/*` maps to `src/*`.
