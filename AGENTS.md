# AGENTS.md — Sentinel repository instructions

## Mission and sources of truth

Build Sentinel, a personal, frontend-first, simulated cybersecurity operations dashboard. Read `plan.md` before changing code. Inspect the user's attached `RPReplay_Final1797479308.mov` if available. Treat it as the primary reference for motion, density, visualizations and level of polish, not a design to copy exactly. Build an original Sentinel interface; do not use Bastion branding, proprietary assets, screenshots as UI, or generic sci-fi imagery as substitutes for functional charts. If the video is not accessible, use the timestamped reference descriptions in plan.md and state that limitation.

Latest explicit user requirements take precedence over proposed defaults. Never claim work was completed or tested without evidence.

## Required stack and scope

- Next.js 16 App Router, React 19, strict TypeScript, Tailwind CSS v4, Framer Motion, Lucide React.
- Inter, Oswald, JetBrains Mono, Canvas 2D and lightweight SVG/CSS charts.
- Four views: Threats, Incidents, Assets, Compliance; animated top-nav tab switching; desktop-first responsive layouts.
- Interactive 2.5D enterprise map, continuous simulation and deterministic demo mode, visible simulation status, pause/resume/replay, readable live clock, search/filters and detail interactions.
- No backend, authentication, real scanning, database, paid APIs, or deployment unless explicitly requested. All data is synthetic; no real credentials or customer data.
- Do not silently change major framework versions. Check repository/package manager first and verify compatible dependencies. Avoid additional libraries without clear necessity.

## Architecture and style

- Follow the modular folder structure in plan.md. Keep app router entrypoints thin; keep interactive code in client components, with browser APIs in effects.
- Use descriptive names, typed interfaces, strict TypeScript, finite unions and small cohesive components. No unjustified any, unsafe casts, duplicated constants, giant monolithic files, or unused placeholders.
- Centralize tokens, formatters, data contracts, seeded mock data and simulation transitions. Keep derived metrics consistent across views. Separate data source logic from the UI for future integration.
- Prefer pure functions and deterministic seeds; derive data instead of duplicating state. Store references by stable IDs. Handle missing IDs, empty filtered results and reset behavior.
- Visuals: compact but legible panels, restrained teal/crimson/amber accents, precise typography, subtle glows, clear visual hierarchy, one original logo. Avoid giant headers, generic marketing cards, unnecessary decorative copy, bulky rounded panels and excessive neon effects.
- Use semantic buttons, labels, landmarks, logical keyboard navigation, visible focus and meaningful severity text. Provide accessible list/detail alternatives to canvas-only interactions. Respect reduced motion. No inert controls.

## Animation and performance

- Use Framer Motion for layout/entrance/tab transitions, CSS for simple effects and Canvas 2D for continuously moving graphics.
- Use one RAF loop per active canvas, elapsed-time rather than frame-dependent updates, cleanup on unmount, DPR-aware resizing and reusable projected geometry. Avoid React state updates at frame rate; pause offscreen rendering where feasible.
- Use single simulation scheduler, cleanup intervals/subscriptions and keep bounded event/sample histories. Test Strict Mode behavior.
- Prefer stable keys and memoize only where useful. Add performance targets as goals, not claims of measured FPS.

## Working agreement

1. Inspect the workspace, current project state and applicable repository instructions before editing. Preserve unrelated existing work.
2. Follow plan.md phases; build real interactions rather than screenshot-only mockups. Update phase/checklist status as work proceeds.
3. Make sensible local decisions without needless questions; ask only when a material requirement or permission is missing. Note deviations from the approved plan.
4. Do not run destructive cleanup, expose secrets, publish/deploy, commit/push, or add external services without authorization.
5. Keep progress updates concise. Never present a placeholder as a finished feature or claim code is production-ready if unverified.
6. Write README with commands, architecture, simulation caveats and data adapter extension points.

## Verification

Use the repository's chosen package manager. For npm, provide and run:
- `npm run lint` (ESLint CLI, not removed framework-specific commands)
- `npm run typecheck` (tsc --noEmit)
- `npm test` (actual tests, not an empty success script)
- `npm run build`

Add tests for seeded determinism, pause/resume/replay, bounded records, risk ranges, references, derived metrics and coordinate transformations. Use browser tooling if available: inspect all four views at desktop and mobile widths, exercise controls, check canvas resizing and console errors, and fix layout/interaction problems. Test reduced motion. If tools or dependencies are unavailable, state exactly what could not be verified. Never fabricate screenshots or build results.

Delivery: complete runnable source with lockfile, configuration, README and verification summary; clean source ZIP if supported. Exclude node_modules, .next, environment secrets and temporary logs from archive. Report actual changes, test outcomes, remaining limitations and deviations.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
