# Sentinel

![Sentinel cover illustration showing a teal radar and isometric servers]([docs/sentinel-thumbnail.png](https://github.com/EDProgrammerist/Sentinel-Dashboard/blob/main/docs/Sentinel's%20teal%20digital%20defense.png?raw=true))

![Personal project](https://img.shields.io/badge/Personal_project-Not_for_sale-0F766E?style=for-the-badge)
![Next.js 16](https://img.shields.io/badge/Next.js%2016-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React 19](https://img.shields.io/badge/React%2019-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind%20CSS%204-0F172A?style=for-the-badge&logo=tailwindcss&logoColor=38BDF8)
![Framer Motion](https://img.shields.io/badge/Framer%20Motion-191919?style=for-the-badge&logo=framer&logoColor=white)

Sentinel is a personal, frontend-only simulated security operations dashboard. Explore fictional threats, incidents, devices, and audit evidence in four interactive views. Sentinel is **not for sale**.

## Credits

The original design inspiration is **Bastion**, a security operations center template from **Build Index**. Credit for Bastion goes to **Ayoub Ehirchiou**, the operator and copyright holder listed by Build Index. [Original Bastion template](https://buildindex.dev/templates/bastion) · [Build Index attribution](https://buildindex.dev/legal)

The README badges follow the Shields.io style collected by Alexandre Sanlim. [Badges4-README.md-Profile](https://alexandresanlim.github.io/Badges4-README.md-Profile/#/)

## Dashboard views

| View | What you can explore |
| --- | --- |
| Threats | Rotate the animated network topology, select a zone, filter the event feed, and inspect risk trends. |
| Incidents | Select a case, follow its response timeline, inspect affected hosts, and export a simulated report. |
| Assets | Search and filter 418 fictional devices by type, severity, patch status, or exposure. Select a device to locate it on the isometric map. |
| Compliance | Compare fictional frameworks, filter controls by evidence status, and inspect the audit countdown and weekly heatmap. |

Use **Pause stream** on Threats or open the avatar menu for playback controls. **Run demo** starts a deterministic 16-second walkthrough. **Replay** restarts it, and **Live** returns to the ongoing simulation. The simulated UTC clock pauses with the feed.

## Quick start

Use Node.js 24 or 25 and npm. From the project root, install the locked dependencies and start the development server.

```bash
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). The project uses bundled fonts and requires no environment variables or service accounts.

Build and serve the production app locally.

```bash
npm run build
npm start
```

## Stack and structure

Next.js 16 App Router and React 19 provide the application shell. TypeScript defines the data model, Tailwind CSS 4 and CSS handle the layout, and Framer Motion and Canvas 2D render transitions and maps. Icons are from Lucide React.

| Path | Purpose |
| --- | --- |
| `app/` | Next.js entry points, styles, and font setup |
| `components/` | Dashboard shell, views, and visualizations |
| `hooks/useCanvas.ts` | Canvas resize handling, visibility, and animation scheduling |
| `lib/` and `types/` | Seeded records, typed data, simulation transitions, and drawing helpers |
| `tests/` | Simulation and coordinate tests |

A shared reducer drives the four views using one scheduler. The simulation retains up to 250 events and 60 chart samples. The radar uses separate static and animated layers, and the isometric map redraws on demand once the towers finish rising. Canvas rendering is capped at 2× pixel density.

All events, devices, scores, and audit results are fictional. Escalation and reassignment change local UI state. To connect a future feed, implement the `Source` interface in `lib/simulation.ts` and validate incoming records before dispatching updates.

## Checks

```bash
npm run lint
npm run typecheck
npm test
npm run build
```
