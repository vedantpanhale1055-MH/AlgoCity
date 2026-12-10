# AlgoCity — Technical Requirements Document (TRD)

**Author:** Vedant Panhale
**Status:** Draft v1
**Companion:** prd.md, design.md

---

## 1. Architecture Overview

```
Browser (Next.js)
  ├─ Monaco editor
  ├─ City view (D3-force + SVG; PixiJS later)
  └─ Pages (SSR for public city + OG)
        │ HTTPS
        ▼
API (FastAPI or Node)
  ├─ Auth (GitHub OAuth)
  ├─ Problems / Submissions
  ├─ City (nodes, edges)
  ├─ Social (cheers, leaderboard)
  └─ OG image service
     │            │             │
     ▼            ▼             ▼
 Postgres       Redis      Judge0 / Piston
 (source of    (leaderboard, (sandboxed
  truth)        cache, queue) execution)
```

## 2. Tech Stack

| Layer | Choice | Notes |
|---|---|---|
| Frontend | Next.js (App Router), TypeScript | SSR for public pages |
| Editor | Monaco | JS + Python |
| City viz | D3-force + SVG (v1); PixiJS for isometric (later) | Layout via force simulation |
| Backend | FastAPI (Python) or Node (Express/Fastify) | Pick one; Node keeps one language |
| DB | Postgres | Primary store |
| Cache/queue | Redis | Leaderboards, caching, judge job queue |
| Judge | Judge0 or Piston (self-hosted) | Never build own sandbox |
| Auth | GitHub OAuth | Session cookie (httpOnly) |
| OG images | Server-rendered (Satori / @vercel/og or Playwright) | Per-city card |
| Hosting | Vercel (web), Fly.io/Railway (API, judge), managed Postgres/Redis | |
| CI | GitHub Actions | Lint, test, build |

## 3. Data Model

```sql
users(
  id uuid pk, github_handle text unique, avatar_url text,
  streak int default 0, last_active date, created_at timestamptz
)

problems(
  id uuid pk, slug text unique, title text, topic text,
  difficulty text, statement_md text, algorithm_id text,
  benchmark_runtime_ms numeric, benchmark_memory_kb int,
  benchmark_ops bigint null, created_at timestamptz
)

test_cases(
  id uuid pk, problem_id fk, input text, expected text,
  is_sample bool, weight int default 1
)

submissions(
  id uuid pk, user_id fk, problem_id fk, language text, code text,
  status text, runtime_ms numeric, memory_kb int, ops bigint null,
  complexity text null, score numeric, tier text null,
  created_at timestamptz
)

nodes(  -- buildings
  id uuid pk, user_id fk, algorithm_id text, problem_id fk,
  tier text, best_submission_id fk, runtime_ms numeric, memory_kb int,
  solved_at timestamptz, upgraded_at timestamptz null,
  unique(user_id, problem_id)
)

edges(
  id uuid pk, user_id fk null,           -- null = global concept edge
  from_node text, to_node text,          -- algorithm_id (concept) or node id (improvement)
  type text check (type in ('concept','improvement')),
  complexity_before text null, complexity_after text null,
  strength int default 1, created_at timestamptz
)

algorithms(  -- static catalog
  id text pk, name text, topic text, building_type text, description text
)

concept_edges(  -- static dependency graph
  from_algo text, to_algo text, reason text
)

badges(id text pk, name text, description text)
user_badges(user_id fk, badge_id fk, earned_at timestamptz)
cheers(id uuid pk, from_user fk, to_user fk, created_at timestamptz)
```

Indexes: `submissions(user_id, problem_id, created_at desc)`, `nodes(user_id)`, `edges(user_id)`.

## 4. API Design (REST)

| Method | Path | Purpose |
|---|---|---|
| GET | `/auth/github` → `/auth/github/callback` | OAuth login |
| GET | `/me` | Current user |
| GET | `/problems?topic=&difficulty=` | List problems |
| GET | `/problems/:slug` | Problem detail, samples |
| POST | `/problems/:slug/run` | Run against samples |
| POST | `/problems/:slug/submit` | Run all tests, score, update city |
| GET | `/submissions/:id` | Submission result (poll) |
| GET | `/city/me` | Full city graph (nodes, edges, ghosts, districts) |
| GET | `/city/:handle` | Public city |
| GET | `/city/:handle/replay` | Ordered events for time-lapse |
| GET | `/city/:handle/path?from=&to=` | Learning path |
| POST | `/city/:handle/cheer` | Leave a cheer |
| GET | `/leaderboard/weekly` | Top users |
| GET | `/daily` | Today's challenge |
| GET | `/og/city/:handle.png` | OG image |

**Submit response example**
```json
{
  "submissionId": "…",
  "status": "accepted",
  "runtimeMs": 12,
  "memoryKb": 8400,
  "tier": "tower",
  "city": {
    "nodeCreated": false,
    "nodeUpgraded": { "from": "hut", "to": "tower" },
    "edgeCreated": { "type": "improvement", "before": "O(n²)", "after": "O(n)" }
  },
  "badgesEarned": ["beat-benchmark"]
}
```

## 5. Judge Flow

1. Client POSTs code + language.
2. API validates (size limit, language) and stores a `submissions` row with `status=queued`.
3. Job pushed to Redis queue; worker sends each test case to Judge0/Piston with CPU, wall-time and memory limits.
4. Worker collects verdicts. If any test fails → `wrong_answer` / `runtime_error` / `tle`; no city update.
5. If all pass → measure performance (see §6), compute tier.
6. Transaction: update submission, upsert node, create improvement edge if tier upgraded, update streak, award badges.
7. Client polls `/submissions/:id` (or SSE) and animates result.

**Sandbox controls:** no network, read-only FS, CPU/memory/time caps, process limits, output size cap, per-user rate limit (e.g. 10 submits/min).

## 6. Efficiency Scoring

- **Correctness gate:** all tests must pass.
- **Measurement:** run N=5 times, take median runtime; for fairness, prefer operation counts where feasible (instrumented counters) and use runtime as fallback.
- **Ratio:** `ratio = user_metric / benchmark_metric`.

| Tier | Condition |
|---|---|
| Hut | passes |
| House | ratio ≤ 3.0 |
| Tower | ratio ≤ 1.5 |
| Skyscraper | ratio ≤ 1.0 (matches benchmark) |
| Landmark | ratio < 1.0 (beats benchmark; apply tolerance band to avoid noise) |

- Memory used as secondary factor (tier capped one level if memory > 3x benchmark).
- Complexity label (e.g. O(n²)) comes from per-problem rules: pick labels by comparing against reference scaling runs on larger inputs, or author-tagged solution patterns. Treat as best-effort.
- **Upgrade rule:** re-solve with better tier → update node, create improvement edge from previous best to new.

## 7. City Graph Logic

- **Concept edges:** static table (BFS→Dijkstra, DFS→Topological Sort, Binary Search→Search on Answer, Recursion→Memoization→DP). Rendered between a user's nodes when both exist; otherwise the target becomes a ghost.
- **Ghost buildings:** for each unsolved algorithm whose prerequisite is solved, return as ghost with `suggestedProblemId`.
- **Edge color:** `none→grey`, `upgrade→green`, `optimal→gold`.
- **Edge strength:** count of later solves that reuse the earlier concept (tagged per problem).
- **Districts:** group by `algorithms.topic`; mastery = solved / total in topic.
- **Learning path:** BFS/Dijkstra shortest path over the user's graph between two node ids.
- **Layout:** D3-force with fixed district anchors; persist node positions per user to keep the city stable between visits.

## 8. Frontend Architecture

- Routes: `/`, `/problems`, `/problems/[slug]`, `/city`, `/u/[handle]`, `/daily`, `/leaderboard`, `/badges`.
- State: React Query for server state; Zustand for UI state (selection, filters, replay).
- City component: `<CityCanvas>` (SVG + D3-force), `<Building>`, `<Edge>`, `<GhostBuilding>`, `<DetailPanel>`, `<Minimap>`, `<ReplayControls>`.
- Public pages server-rendered; `generateMetadata` sets OG tags pointing to `/og/city/:handle.png`.
- Accessibility: keyboard focus on buildings, ARIA labels, reduced-motion fallback for pulses/confetti.
- Performance budget: city with 100 nodes at 60fps; lazy-load Monaco.

## 9. Time-lapse Replay

- Server returns ordered events `{type, nodeId|edgeId, at}` from `solved_at` / `upgraded_at`.
- Client compresses real time into ~20s with easing; plays building spawn, line draw, pulse.
- Optional: export as GIF/MP4 later (client capture or server Playwright).

## 10. Social and Leaderboards

- Redis sorted set `leaderboard:week:<iso-week>`; score = weighted sum of tier points + streak bonus.
- Reset weekly via cron; archive top 10 to Postgres for "city of the week".
- Cheers rate-limited (1 per visitor per city per day).

## 11. Security and Privacy

- OAuth state parameter, CSRF protection, httpOnly SameSite cookies.
- Input size limits; reject binary payloads.
- Public city shows buildings and metadata; **code visibility toggle** (default: private, user can make public).
- Rate limit by user and IP; judge workers isolated from the DB network.
- Do not log submitted code in plaintext to third-party services.

## 12. Testing and CI

- Unit: scoring, tier calc, graph logic.
- Integration: submit flow with mocked judge; DB transactions.
- E2E (Playwright): login → solve → building appears → share page.
- Problem validation script: run benchmark solution against all tests before publishing a problem.
- CI: lint, type-check, tests, build on every PR.

## 13. Observability

- Structured logs; request IDs.
- Metrics: judge queue depth, judge latency, submit success rate.
- Error tracking (Sentry).

## 14. Milestones

| Milestone | Deliverable |
|---|---|
| M0 | React + D3 prototype: 10 nodes, 12 concept edges (static data) |
| M1 | 10 problems + benchmarks authored and validated |
| M2 | Judge0 integration, run-and-score flow, GitHub auth |
| M3 | Tiers, improvement edges, saved progress, ghost buildings |
| M4 | Public city pages, OG cards, time-lapse |
| M5 | Streaks, daily challenge, leaderboard, badges, cheers |

## 15. Risks (Technical)

| Risk | Mitigation |
|---|---|
| Sandbox escape / abuse | Managed Judge0/Piston, strict limits, isolated network |
| Noisy timing | Median of N runs, op counts, tolerance band |
| Judge cost/latency | Queue + worker autoscale, cache identical submissions |
| Graph layout instability | Persist positions, fixed district anchors |
| OG image latency | Cache by city version, regenerate on change |
