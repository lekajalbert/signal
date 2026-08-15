# Signal by Chatarmin

Signal is a churn-risk workspace for e-commerce support teams. It surfaces customers who are showing signs of churning, explains *why* they were flagged, and lets a team member send an AI-drafted win-back message in a single click — then tracks the outcome all the way through to recovery.

The product is built around a simple three-step flow:

1. **Detect** — Conversations where churn risk is rising are ranked by signal strength (health score, order value trend, days since last activity) and grouped by risk tier: High risk, Watch, and Stable.
2. **Signal** — Flagged conversations land in an inbox-style view with the full message thread and a "Why this was flagged" panel that explains the specific reasons a client was surfaced.
3. **Keep** — Every flagged client gets an AI-drafted win-back message, ready to send in one click. The page tracks each client through a pipeline — Needs outreach → Awaiting response → Responded → Recovered — with the full message history and lifetime-value impact visible at every stage.

This is a front-end prototype: all data (clients, conversations, message history) is mocked locally in `src/data/`, and the "AI drafts" are generated client-side from templates rather than a real model. There is no backend or database.

## Tech stack

- **React 19** + **TypeScript** — UI and app logic
- **Vite** — dev server and build tooling
- **Tailwind CSS v4** — styling (via `@tailwindcss/vite`)
- **React Router v7** — client-side routing (`/detect`, `/signal`, `/keep`)
- **jsPDF** + **jspdf-autotable** — CSV/Excel/PDF export from the Detect page
- **@fontsource/inter** — self-hosted Inter font, no external font requests

## Project structure

```
src/
  App.tsx                     # Shell: top nav, tab-switch animation, routes
  main.tsx                    # Entry point, wraps App in BrowserRouter
  index.css                   # Tailwind entry + design tokens (brand color, font)
  icons.tsx                   # All inline SVG icons used across the app
  components/
    DetectPage.tsx            # Risk table, filters, sort, export, client detail panel
    SignalPage.tsx            # Conversation inbox, message thread, flag reasons
    KeepPage.tsx               # Win-back pipeline, AI draft compose panel
  data/
    conversations.ts          # Mock client/conversation records
    messages.ts                # Mock message threads used on the Signal page
  lib/
    conversationDisplay.ts    # Shared style/label maps, portrait + logo lookups
    format.ts                  # Small formatting/parsing helpers (dates, currency, LTV)
public/
  armin-logo-blue.svg          # Chatarmin logo used in the header
vercel.json                   # SPA rewrite rule (see Deployment below)
```

## Getting started

### Prerequisites

- **Node.js** `20.19+` or `22.12+` (required by Vite 8 — check with `node -v`)
- **npm** (ships with Node)

### Installation

```bash
git clone https://github.com/lekajalbert/chatarmin-signal.git
cd chatarmin-signal
npm install
```

### Running locally

```bash
npm run dev
```

This starts the Vite dev server, printing a local URL (typically `http://localhost:5173`). Open it in your browser — the app defaults to the Detect page at `/detect`.

The dev server supports hot module reloading, so most edits show up instantly without a full refresh.

## Available scripts

| Command           | What it does                                                        |
| ------------------ | --------------------------------------------------------------------- |
| `npm run dev`     | Starts the local development server with hot reload                 |
| `npm run build`   | Type-checks the project and builds a production bundle into `dist/` |
| `npm run preview` | Serves the production build from `dist/` locally, for a final check |

To type-check without building, run `npx tsc --noEmit`.

## Routing

The app uses client-side routing with three top-level pages:

- `/detect` — default route (`/` redirects here)
- `/signal` — optionally `?client=<id>` to deep-link a specific conversation
- `/keep` — optionally `?client=<id>` to deep-link and auto-open that client's compose panel

Because routing is entirely client-side, a plain static file server needs to be told to serve `index.html` for any unknown path (otherwise refreshing on `/signal` returns a 404). The dev server handles this automatically.

## Deployment

The app is a static build (`npm run build` → `dist/`) and is currently deployed on Vercel. `vercel.json` at the project root configures the SPA fallback rewrite so that `/detect`, `/signal`, and `/keep` resolve correctly on refresh or direct link, rather than 404ing:

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

If you deploy elsewhere (Netlify, GitHub Pages, etc.), you'll need the equivalent SPA-fallback rewrite for that host.
