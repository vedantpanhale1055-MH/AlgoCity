# 🏙️ AlgoCity: Build a City From Your Code

A coding practice platform where every problem you solve becomes a building in your own city.

**Live demo:** https://algocity-ved.vercel.app

## Why AlgoCity

DSA practice is an endless checklist, and progress is a bare number. AlgoCity turns it into a city you can explore and share.

## Features

- **30 original problems** across Array, String and Hash Map, in Python and JavaScript
- **Server-side judge** with visible examples and hidden test cases
- **My City:** one district per topic, one plot per problem, saved to your account
- **GitHub sign-in**
- **Public city page** at `/u/<handle>`, with a share link
- **Privacy control:** make your city visible only to you
- Dark mode

## Tech Stack

| Layer | Tools |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS 4 |
| Backend | Node.js, Fastify, TypeScript |
| Database | PostgreSQL |
| Auth | GitHub OAuth, cookie sessions |
| Hosting | Vercel (frontend), Render (backend) |

## Project Structure

```
AlgoCity/
├─ frontend/    React app
├─ backend/
│  ├─ src/      API routes, auth, judge
│  ├─ db/       SQL files, problems, reference solutions
│  └─ scripts/  Problem import, judge tests
└─ docs/        PRD, TRD, design spec
```

## Run Locally

You need Node.js 22+, Python 3, PostgreSQL (with `psql`) and a [GitHub OAuth app](https://github.com/settings/developers) with the callback URL `http://localhost:4000/auth/github/callback`.

### Backend

```bash
cd backend
npm install
cp .env.example .env    # set DATABASE_URL, GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET
```

First-time database setup, on an empty database. Set `DATABASE_URL` in your shell too, and run in this order:

```bash
npm run db:setup
psql "$DATABASE_URL" -f db/001_progress.sql
psql "$DATABASE_URL" -f db/002_tiers.sql
psql "$DATABASE_URL" -f db/003_problems.sql
psql "$DATABASE_URL" -f db/004_verdict.sql
npx tsx scripts/import-problems.ts db/problems.json
```

In PowerShell, use `$env:DATABASE_URL` in place of `"$DATABASE_URL"`.

> `003_problems.sql` drops and rebuilds the problem tables. Don't run `db:setup` again after it.

```bash
npm run dev             # http://localhost:4000
```

### Frontend

```bash
cd frontend
npm install --legacy-peer-deps
cp .env.example .env
npm run dev             # http://localhost:3000
```

### Test the judge

```bash
cd backend
npx tsx scripts/test-judge.ts
```

## Deploy

- **Frontend (Vercel):** root directory `frontend`, install command `npm install --legacy-peer-deps`, output `dist`. `vercel.json` forwards `/api/*` to the backend.
- **Backend (Render):** root directory `backend`, build `npm install && npm run build`, start `npm start`. Set the variables from `.env.example`, plus `NODE_ENV=production`.

## Known Limitations

- **The judge is not sandboxed.** It runs submitted code directly on the server. It is off in production unless `ALLOW_UNSAFE_JUDGE=true`; don't enable that on a public site.
- **Buildings can be faked.** The older `/submit` endpoint trusts the tier sent by the browser.
- Every accepted solution earns a Tower; performance tiers aren't measured yet.
- Daily challenge, leaderboard and badges still use sample data.
- "Delete account" only clears browser data.

## Roadmap

- [ ] Sandboxed judge (Docker or Judge0)
- [ ] Remove the client-trusted `/submit` endpoint
- [ ] Real account deletion
- [ ] Performance-based tiers: Hut → House → Tower → Skyscraper → Landmark
- [ ] Concept lines between buildings
- [ ] Real streaks, badges and leaderboard
- [ ] More topics, tests and CI

## Docs

[PRD](docs/prd.md) · [TRD](docs/trd.md) · [Design spec](docs/design.md)

## Author

**Vedant Panhale**: [GitHub](https://github.com/vedantpanhale1055-MH) · [LinkedIn](https://linkedin.com/in/vedant-panhale)