# ElderCare Monitor

<p align="center">
  <img alt="ElderCare Monitor" src="https://capsule-render.vercel.app/api?type=waving&height=180&color=0:0EA5E9,50:22C55E,100:F97316&text=ElderCare%20Monitor&fontColor=ffffff&fontSize=42&fontAlignY=36&desc=Smart%20eldercare%20safety%20monitoring%20with%20real-time%20alerts&descAlignY=58" />
</p>

<p align="center">
  <a href="https://bun.sh"><img alt="Bun" src="https://img.shields.io/badge/Bun-1.3+-14151A?style=for-the-badge&logo=bun&logoColor=white" /></a>
  <a href="https://react.dev"><img alt="React" src="https://img.shields.io/badge/React-19-149ECA?style=for-the-badge&logo=react&logoColor=white" /></a>
  <a href="https://vite.dev"><img alt="Vite" src="https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=FFD62E" /></a>
  <a href="https://www.typescriptlang.org"><img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5.6-3178C6?style=for-the-badge&logo=typescript&logoColor=white" /></a>
  <a href="https://hono.dev"><img alt="Hono" src="https://img.shields.io/badge/Hono-4-E36002?style=for-the-badge&logo=hono&logoColor=white" /></a>
  <a href="https://tailwindcss.com"><img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" /></a>
  <img alt="WebSocket" src="https://img.shields.io/badge/WebSocket-Realtime-22C55E?style=for-the-badge" />
  <img alt="Release" src="https://img.shields.io/badge/Release-v1.0.0-F97316?style=for-the-badge" />
</p>

ElderCare Monitor is a real-time safety monitoring demo for eldercare facilities. It visualizes resident positions on a floor plan, detects abnormal wandering and lingering behavior, broadcasts alerts over WebSocket, and provides playback plus heatmap analysis for event review.

The project is built as a Bun workspace with a Hono backend, a React/Vite frontend, and a shared TypeScript domain package.

## Highlights

- **Live floor monitoring**: resident markers move on an SVG floor plan with hover cards for room, condition, emergency contact, and behavior profile.
- **Wandering detection**: a sliding-window rule engine identifies repeated corridor crossings within the same segment.
- **Lingering detection**: zone-specific thresholds detect long stays in bathrooms, entries, nurse stations, dining areas, lounges, bedrooms, and corridors.
- **Realtime alert stream**: WebSocket messages push ticks, active alerts, resolved alerts, and simulation speed changes.
- **Trajectory playback**: query resident history by time range, replay movement, and inspect alert markers on a timeline.
- **Heatmap analytics**: aggregate recent positions into area-density grids for 15-minute, 1-hour, 6-hour, and 24-hour views.
- **Soft-copyright material tooling**: local scripts generate source-code identification PDFs, a user manual, and a cooperation agreement from private local config.

## Architecture

```text
apps/
  server/        Hono HTTP API, Bun WebSocket service, simulator, detection engine
  web/           React 19 + Vite dashboard, playback, heatmap, realtime store
packages/
  shared/        Shared TypeScript types, alert constants, speed presets
scripts/         Documentation and software-copyright material generators
docs/
  diagrams/      Public diagrams used by the manual
```

```text
Simulator tick
  -> position history ring buffer
  -> wandering / lingering detectors
  -> alert log
  -> WebSocket broadcast
  -> React realtime store
  -> dashboard, alert feed, playback, heatmap
```

## Tech Stack

| Layer | Tools |
| --- | --- |
| Runtime | Bun |
| Backend | Hono, Bun.serve, WebSocket |
| Frontend | React 19, Vite 6, TypeScript, React Router, Zustand |
| Styling | Tailwind CSS 4, custom dashboard CSS |
| Shared model | Workspace package `@eldercare/shared` |
| Documents | Puppeteer, LaTeX/XeLaTeX, docx |

## Quick Start

Install dependencies:

```bash
bun install
```

Start the backend and frontend together:

```bash
bun run dev
```

Default endpoints:

| Service | URL |
| --- | --- |
| Web app | `http://localhost:5173` |
| API server | `http://localhost:3000` |
| WebSocket | `ws://localhost:3000/ws` |
| Health check | `http://localhost:3000/api/health` |

The simulator starts at 09:00 and advances at `1x` by default. Use the speed controls in the UI or the debug tool below to accelerate alert generation.

```bash
bun run --cwd apps/server src/sim/speed-tool.ts 30
```

## Available Scripts

| Command | Description |
| --- | --- |
| `bun run dev` | Run server and web app together |
| `bun run dev:server` | Run only the Hono/Bun backend |
| `bun run dev:web` | Run only the Vite frontend |
| `bun run build` | Type-check and build the frontend |
| `bun run preview` | Preview the built frontend |
| `bun run docs:scan` | Scan source-code volume before generating copyright material |
| `bun run docs:source` | Generate source-code identification material |
| `bun run docs:capture` | Capture UI screenshots for the manual |
| `bun run docs:manual` | Build the LaTeX user manual PDF |
| `bun run docs:agreement` | Build the cooperation agreement DOCX |
| `bun run docs:all` | Run the full document generation pipeline |

## API

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Service health and timestamp |
| `GET` | `/api/floor` | Floor plan, zones, and path graph |
| `GET` | `/api/residents` | Resident profiles and room metadata |
| `GET` | `/api/alerts/active` | Active alerts |
| `GET` | `/api/alerts/recent?limit=200` | Recent alert history |
| `GET` | `/api/playback?residentId=...&from=...&to=...` | Position trail for one resident |
| `GET` | `/api/heatmap?windowSec=3600&to=...` | Heatmap grid for a time window |

## WebSocket Protocol

Server messages:

```ts
type WsMessage =
  | { type: 'hello'; clockMs: number; speed: number; floor: string }
  | { type: 'tick'; clockMs: number; positions: Position[] }
  | { type: 'alert'; event: AlertEvent }
  | { type: 'alert.resolved'; id: string; endTs: number }
  | { type: 'speed'; speed: number }
  | { type: 'pong'; t: number };
```

Client messages:

```ts
type ClientMessage =
  | { type: 'setSpeed'; speed: number }
  | { type: 'ping'; t: number };
```

## Detection Rules

Alert constants live in `packages/shared/src/constants.ts`.

| Rule | Default |
| --- | --- |
| Bathroom lingering | 8 minutes |
| Corridor lingering | 5 minutes |
| Bedroom lingering | 60 minutes |
| Lounge lingering | 90 minutes |
| Dining lingering | 60 minutes |
| Entry lingering | 3 minutes |
| Wandering window | 10 minutes |
| Wandering threshold | 4 crossings in the same corridor segment |
| Alert cooldown | 90 seconds for the same resident, alert type, and zone |

Severity is derived from threshold ratio:

- `low`: reaches the threshold
- `mid`: at least `1.5x`
- `high`: at least `2.5x`

## Documentation Material Workflow

The repository includes scripts for generating software-copyright registration materials. Real applicant names and signing information should stay local and must not be committed to a public repository.

1. Copy the example config:

   ```bash
   cp docs/soft-copyright.example.json docs/soft-copyright.local.json
   ```

2. Fill local applicant information in `docs/soft-copyright.local.json`.
3. Generate the required files:

   ```bash
   bun run docs:source
   bun run docs:manual
   bun run docs:agreement
   ```

Generated PDFs, DOCX files, screenshots, LaTeX build output, and local applicant config are ignored by git.

## Production Build

Build the web app:

```bash
bun run build
```

Start the backend:

```bash
bun run --cwd apps/server start
```

Serve the frontend build from `apps/web/dist` with a static server or deploy it behind the same reverse proxy as the API server. The default backend port is controlled by `PORT`.

## Project Notes

- The simulator uses in-memory data and is intended for demonstration, testing, and documentation capture.
- The history ring buffer keeps recent positions for playback and heatmap analysis.
- The detection engine is rule-based and intentionally transparent, making thresholds easy to tune for different care scenarios.
- For real deployments, replace the simulator with a positioning-device adapter while preserving the shared `Position` and `AlertEvent` contracts.
