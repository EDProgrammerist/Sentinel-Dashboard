# Sentinel — Implementation Plan

Status: implemented and locally verified.
Goal: a polished, frontend-first, personal cybersecurity Security Operations Center (SOC), delivered as a complete runnable Next.js project.

## 1. Scope and reference

The four supplied 1586 × 992 dashboard screenshots in `references/` guide desktop layout and visual detail. The motion reference is the user's 12-second screen recording, `RPReplay_Final1797479308.mov`. Inspect the video directly before implementing. The external preview controls and page surrounding the embedded dashboard are not part of the application.

| Approximate reference interval | Design intent for Sentinel |
| --- | --- |
| 0–3 s: Threats | Dense network-monitoring dashboard, sweeping radar, pulsing nodes, small live event table, risk gauge and miniature charts. |
| 3–6 s: Incidents | Compact severity queue, selected incident banner, horizontal timeline with progressive milestones, affected assets and response checklist. |
| 6–9 s: Assets | Isometric infrastructure zones and rising server blocks with risk colors, paired with a searchable device inventory. |
| 9–12 s: Compliance | Concentric progress rings, audit countdown, evidence summary, controls and small heatmap. |

Match the supplied panel proportions and content density while keeping the Sentinel logo, synthetic records and functional visualizations. Do not recreate Bastion branding or proprietary artwork. Generic sci-fi HUD images are not acceptable substitutes for working visualizations.

## 2. Requirements

- Project name: Sentinel; four tabs: Threats, Incidents, Assets, Compliance.
- Desktop-first, dense command-center UI; responsive tablet/mobile layouts.
- Top navigation with animated tab transitions; a single application route is sufficient.
- Interactive enterprise network and 2.5D isometric infrastructure.
- Live simulation plus deterministic, replayable demo mode.
- Auto-updating clock, pause/resume, search, filters, chart tooltips, node/device/incident details.
- Frontend only initially. No real vulnerability scanning, authentication, backend or deployment in scope. All records and scores are fictional, visibly marked as simulated.
- Deliver complete source, dependency lockfile, README, and verification results. Do not include node_modules or secrets.

## 3. Stack

Next.js 16 App Router, React 19, TypeScript (strict), Tailwind CSS v4, Framer Motion (use compatible installed package/imports), Lucide React. Inter for UI text, Oswald for headings, JetBrains Mono for numeric values/logs. Use next/font where practical with sensible fallback fonts if font downloads are unavailable. Use Canvas 2D for network/isometric visualizations and SVG or CSS for gauges, rings and small charts. Prefer React Context plus reducer/selectors or a small external store over unnecessary dependencies. Keep rendering state separate from domain data. Verify exact dependency compatibility; never silently downgrade required major versions.

## 4. Visual specification

- Background #080C12, surfaces #101821, borders #22303D, text #E2E8F0, secondary #64748B (increase contrast for essential small text).
- Primary teal #2DD4BF; crimson #F43F5E; amber #F59E0B; blue #60A5FA.
- Compact panels with 6–8px corners; 8–16px gaps; restrained accent lighting. Prefer fine borders and muted surfaces, not bright neon frames, oversized hero titles, glass everywhere or generic stock imagery.
- Dense but legible technical instrumentation. Use tabular numbers, meaningful chart labels and concise content.
- Header: original Sentinel mark, tab nav, simulation mode/status, UTC or clearly labeled local clock and feed controls. Provide replay in demo mode.
- Design at 1440x900 and verify at 1920x1080, 1024x768, 768x1024, and ~390px wide. Let panels stack naturally rather than shrinking the desktop view.

## 5. Views and acceptance criteria

### Threats
- Prominent custom network view with six labeled enterprise zones (core, firewall, cloud, endpoints, office and data center), links, moving packets, restrained radar sweep and severity pulses.
- Adjacent composite risk gauge and compact blocked/flagged statistics with sparklines.
- Recent event table sorted newest first; top targets chart. Severity filtering/search affect actual records.
- Hover/focus/select nodes to show health/status and correlated events. Show clear legend, selection, empty state and reset.

### Incidents
- Compact queue sorted using severity and recency, summary counts, selectable records.
- Selected incident detail, status/severity, affected assets, response duration and read-only simulated response checklist.
- Horizontal incident timeline with detection, triage and containment stages; milestones must reflect timestamps and details.
- Selection updates all dependent panels. Do not invent operational response claims.

### Assets
- Canvas 2.5D isometric zones using projected coordinates, sorted depth, tower/server geometry and severity accents. Animate relevant blocks on entry rather than looping expensive layout effects.
- Inventory cards/table with risk, device type, zone, patch status and exposure.
- Search by hostname; filters by type and risk; cross-highlight map and inventory selection.
- Keyboard-accessible device list as an alternative to canvas pointer hit-testing.

### Compliance
- Concentric rings for fictional framework coverage, overall score, audit countdown, evidence totals by status.
- Controls checklist and control/domain heatmap. Ring and filter selections update control list; heatmap cells expose labels/values.
- Clearly identify all framework labels and figures as simulated, not actual certifications.

## 6. Shared data and simulation

Use typed records for Zone, Asset, ThreatEvent, Incident, TimelineEvent, Control and Framework; IDs, timestamps and finite enumerations for severity/status.
- Seed a reproducible dataset (~400 logical assets; aggregate by zone for map clarity). Simulate 1–3 events/sec and evaluate derived risk periodically (~5s).
- Domain state: assets, incidents, events, controls, simulation time, mode and running state. Derive consistent counts, charts and selected details from state instead of independently randomizing each card.
- Incident references affected asset IDs; events reference target asset and zone. Risk updates are bounded to 0–100.
- Cap event history (e.g. 250 records) and chart samples (e.g. 60); keep cumulative counters separately.
- Implement an interface for data/event sourcing so a future API/WebSocket adapter can replace the simulator.
- Live mode is continuous; pause freezes simulated events/counters but wall clock may continue if separately labeled.
- Demo mode resets to seeded state, sequences view transitions roughly 3–4s per tab and plays a deterministic event timeline. Replay resets the clock/seed/sequence; manual tab click may exit auto-advance, with clear state.
- Ensure exactly one simulation scheduler and no duplicate work under React Strict Mode; cancel timers and subscriptions on cleanup.
- Clearly handle empty results, stale selections, missing asset references, invalid dates and narrow viewports.

## 7. Motion and rendering architecture

| Effect | Method | Suggested duration |
| --- | --- | --- |
| Tab transitions | AnimatePresence, opacity/translation | 300–450 ms |
| Panel entrance | staggered motion | 250–400 ms |
| Navigation indicator | shared layout animation | 200–300 ms |
| Counter transitions | numeric interpolation | 400–700 ms |
| Chart/ring entrance | SVG/CSS motion | 600–1000 ms |
| Radar, packet movement, node pulses | Canvas requestAnimationFrame | radar 6–8 s per turn |
| Hover/selection | CSS or motion | 120–180 ms |

Canvas: high-DPI backing buffer with capped DPR (e.g. 2), ResizeObserver, logical coordinate system, cached geometry, elapsed-time animation and one RAF loop per active canvas. Cancel RAF on unmount; stop updating hidden canvases; separate pointer hit testing from render loop. Avoid setState each frame. Target 60 FPS where hardware permits, not a guarantee. Respect prefers-reduced-motion by disabling decorative continuous movement and shortening transitions; keep controls functional and data readable.

## 8. Repository layout

```text
sentinel/
  app/
    globals.css
    layout.tsx
    page.tsx
  components/
    charts/
      ExposureMap.tsx
      FrameworkRings.tsx
      IncidentTimeline.tsx
      MiniBars.tsx
      ThreatGauge.tsx
      ComplianceHeatmap.tsx
    hero/
      Topology.tsx
    shell/
      Backdrop.tsx
      Logo.tsx
      TopBar.tsx
    ui/
      Panel.tsx
      Badge.tsx
      DataTable.tsx
      Tooltip.tsx
      AnimatedCounter.tsx
    views/
      ThreatsView.tsx
      IncidentsView.tsx
      AssetsView.tsx
      ComplianceView.tsx
    App.tsx
    motion.tsx
  hooks/
    useSimulation.ts
    useLiveClock.ts
    useCanvas.ts
  providers/
    SimulationProvider.tsx
  lib/
    canvas.ts
    constants.ts
    data.ts
    format.ts
    simulation.ts
    reduced-motion.ts
  types/
    index.ts
  public/
  tests/
  AGENTS.md
  plan.md
  README.md
  package.json
  package-lock.json (or existing package-manager lockfile)
  next.config.ts
  postcss.config.mjs
  tsconfig.json
  eslint.config.mjs
```

Adapt names and boundaries when justified; avoid placeholder files or abstractions without a purpose.

## 9. Execution phases

- [x] P0: Inspect repository and video; confirm reference cues, proposed original compositions, dependency availability, and existing conventions.
- [x] P1: Scaffold or adapt Next.js project, typography, tokens, responsive shell, tab navigation and reusable accessible panel components. Check build.
- [x] P2: Implement seeded data, pure simulation transitions, shared state and controls. Test deterministic replay, references, bounded history and pause/resume.
- [x] P3: Build Threats and canvas network; validate visibility, hit-testing, chart consistency and actual filters.
- [x] P4: Build Incidents and linked event/asset details; validate selection and timeline.
- [x] P5: Build Assets with projected isometric geometry and device filters; validate map/list selection.
- [x] P6: Build Compliance and linked controls, rings, evidence and heatmap; validate calculations and accessibility.
- [x] P7: Refine animations and demo choreography; verify responsive layouts, motion preference and timer/RAF cleanup.
- [x] P8: Run lint, type check, tests and production build; open in browser, interact with all tabs and inspect desktop/mobile screenshots. Fix visible issues. Complete README and package source.

## 10. Definition of done

- [x] All four tabs usable without reload; no dead clickable elements.
- [x] Canvas topology and isometric assets are functional, animated, interactive and visually crisp.
- [x] All mock statistics are synchronized and accurately labeled.
- [x] Pause, resume, mode switch, replay, search, filters, selections and tooltips work.
- [x] Keyboard navigation and focus states; readable contrast; no color-only severity indicators; accessible text alternatives for canvas.
- [x] No unwanted overflow, clipping, layout shift, hydration errors or console errors.
- [x] Reduced motion works; no unbounded history or intervals/RAF surviving unmount.
- [x] Unit tests for key data transitions and projections; browser smoke tests for key user flows where tooling supports them.
- [x] Verify `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` (or documented package-manager equivalents); report actual outputs and any limitations.
- [x] README includes installation, development, production, simulation modes, architecture, limitations and future API integration.
- [x] Complete downloadable clean source archive, if environment supports packaging.

## Verification scope

The 16-second demo spends four seconds per view. The dashboard uses local Fontsource packages and a shared reducer in App. The map shows up to nine devices per platform, combining Office and Endpoints on one platform. All 418 devices are accessible through inventory.

ESLint, TypeScript, six Node tests and the Next.js production build passed. Headless Chrome smoke checks covered all views from 320 to 3840 CSS pixels, canvas widths, pause and resume, keyboard hub and chart navigation, filters, empty results, linked selections, reduced motion, replay and demo progression. No page errors or horizontal page overflow appeared in the final checks. Motion emitted its reduced-motion notice. Checks are limited to those flows. In a 3.2-second headless Chrome production sample at 1920 × 1080, the 95th percentile of animation callback intervals on Threats fell from 25.0 ms to 16.6 ms. The settled asset canvas needed no redraws during the sampled interval between updates. These short samples do not measure physically displayed frames, long-term memory usage, other engines or full assistive technology compatibility.
