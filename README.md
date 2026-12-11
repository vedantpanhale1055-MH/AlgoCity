# 🏙️ AlgoCity: Build a City From Your Code

A coding practice platform where every algorithm you master becomes a building, and the lines between buildings show how your skills grew from one problem to the next.

**Live demo:** https://frontend-eight-zeta-9k1b8nom55.vercel.app
**Status:** Frontend prototype complete (demo data). Backend in progress.

---

## Why AlgoCity

DSA practice is an endless checklist. Progress is a bare number ("312 solved"): hard to feel, not worth sharing. AlgoCity turns it into a skyline you can explore and show to recruiters.

- **Buildings** are algorithms you have learned (BFS Tower, Binary Search Lighthouse, DP Power Plant).
- **Efficiency sets the tier:** Hut → House → Tower → Skyscraper → Landmark.
- **Concept lines** show how algorithms depend on each other (BFS → Dijkstra, Recursion → Memoization → DP).
- **Improvement lines** appear when you re-solve and optimize (O(n²) → O(n)).
- **Ghost buildings** suggest what to solve next.

## Features

| Area | Included in prototype |
|---|---|
| City | Districts, buildings by tier, concept and improvement lines, ghost buildings, fog |
| Problems | Problem list, filters, workspace with code editor and results panel |
| Judge | In-browser demo judge (JavaScript) with tier scoring |
| Motivation | Daily challenge, streaks, badges, leaderboard |
| Sharing | Public city page, share dialog, time-lapse replay |
| UX | Onboarding, settings, dark mode, never-punishing "city sleeps" design |

## Tier Scoring

| Tier | Condition |
|---|---|
| Hut | Passes all tests |
| House | Within 3x of benchmark |
| Tower | Within 1.5x of benchmark |
| Skyscraper | Matches benchmark |
| Landmark | Beats benchmark |

## Tech Stack

**Frontend (current):** Vite, React 19, TypeScript, Tailwind CSS 4, Motion, Lucide

**Backend (planned):** Node.js + Fastify + TypeScript, PostgreSQL, Redis, Judge0 or Piston (sandboxed execution), GitHub OAuth, server-rendered OG images

**Hosting:** Vercel (frontend); Railway, Render or Fly.io (backend); Neon or Supabase (database)

## Project Structure

```
AlgoCity/
├─ frontend/     React app (Vite)
│  ├─ src/
│  │  ├─ pages/      Landing, City, Problems, Workspace, Daily, ...
│  │  ├─ components/ Nav, share dialog, replay overlay, ...
│  │  ├─ context/    App state (localStorage for now)
│  │  ├─ data/       Demo city and problem data
│  │  └─ utils/      Demo judge
│  └─ design/        Screen references
├─ backend/      API, database, judge worker (in progress)
└─ docs/
   ├─ prd.md     Product requirements
   ├─ trd.md     Technical requirements
   └─ design.md  Per-page design spec
```

## Getting Started

### Prerequisites
- Node.js 20+
- npm

### Run the frontend
```bash
cd frontend
npm install --legacy-peer-deps
npm run dev
```
Open the URL printed in the terminal.

### Build for production
```bash
npm run build
npm run preview
```

### Deploy
The frontend deploys to Vercel with these settings:
- Root Directory: `frontend`
- Install Command: `npm install --legacy-peer-deps`
- Build Command: `npm run build`
- Output Directory: `dist`
- `frontend/vercel.json` rewrites all routes to `index.html`

## Current Limitations (Prototype)

- Data is hardcoded, and progress is saved in the browser's localStorage only.
- No accounts: every visitor sees the demo user.
- 8 sample problems; the judge runs JavaScript in the browser with per-problem checks. It is not a secure sandbox.
- Leaderboard and other builders are sample data.
- Share links work only for your own browser until the backend exists.

## Roadmap

- [x] Frontend prototype with all core pages
- [x] Live demo on Vercel
- [x] PRD, TRD and design docs
- [ ] Backend scaffold: Fastify, Postgres, `/health`
- [ ] Schema and seed data (problems, concept edges)
- [ ] Read endpoints: problems, city, public city
- [ ] GitHub login
- [ ] Real sandboxed judge (Judge0 or Piston), JavaScript and Python
- [ ] Wire frontend to API
- [ ] Public city pages with OG share cards
- [ ] Leaderboard and daily challenge on Redis
- [ ] 15–20 original problems with benchmarks
- [ ] Tests and CI

## Documentation

- [Product requirements (PRD)](docs/prd.md)
- [Technical requirements (TRD)](docs/trd.md)
- [Design spec (per page)](docs/design.md)

## Content Policy

Problems are original or classic algorithm problems. No LeetCode problems are copied.

## Author

**Vedant Panhale**
GitHub: [vedantpanhale1055-MH](https://github.com/vedantpanhale1055-MH) · LinkedIn: [vedant-panhale](https://linkedin.com/in/vedant-panhale)
