# AlgoCity — Product Requirements Document (PRD)

**Author:** Vedant Panhale
**Status:** Draft v1
**Source:** AlgoCity concept document

---

## 1. Summary

AlgoCity is a coding practice platform where every algorithm you master becomes a building in your personal city, and lines between buildings show how your skills grew from one problem to the next. The city is shareable and doubles as portfolio proof of skill.

## 2. Problem

- DSA practice feels like an endless checklist.
- Progress is a bare number ("312 solved"): hard to feel, not worth sharing.
- Learners can't see how topics connect or how much they've improved.
- No portfolio-ready proof of skill beyond a profile badge.

## 3. Goals and Non-Goals

### Goals
1. Make progress visible, emotional and shareable.
2. Reward optimization, not just passing tests.
3. Teach how algorithms relate (concept lines).
4. Give users a recruiter-ready public artifact (city page).

### Non-Goals (v1)
- Large problem library (target 15–20 quality problems, not hundreds).
- Copying LeetCode problems (original/classic problems only).
- Languages beyond JavaScript and Python.
- Real-time multiplayer or contests.
- Mobile-native apps (responsive web only).

## 4. Target Users

**Primary:** Students and job seekers preparing for coding interviews who want motivation, visible progress and something to show recruiters.

| Persona | Need | How AlgoCity helps |
|---|---|---|
| Interview-prep student | Stay motivated, see growth | City grows, never punishes |
| Job seeker | Proof of skill | Public city + share cards |
| Self-learner | Understand topic relationships | Concept lines, learning paths |

## 5. Success Metrics

- 5–10 real users with quoted feedback
- Number of cities shared publicly
- Return rate via daily challenges
- Average improvement edges per user
- Median time from signup to first building (target: < 10 min)

## 6. Core Concepts

| Concept | Definition |
|---|---|
| Building (node) | An algorithm the user has learned, created by solving a problem |
| Tier | Hut → House → Tower → Skyscraper → Landmark, based on efficiency |
| Concept line | Fixed edge: algorithm dependency (BFS → Dijkstra) |
| Improvement line | User edge: created when re-solving with a better tier |
| Ghost building | Suggested next problem, linked by dotted line |
| District | Topic area (Graphs, DP, Trees, Arrays) with mastery bar |
| Fog | Unsolved area, cleared by solving |

## 7. User Stories

### Solve and build
- As a user, I pick a problem and write code in a browser editor.
- As a user, I run my code and see correctness, runtime and memory scored.
- As a user, I see a building appear or upgrade after a passing solve.

### Explore
- As a user, I hover a building to see problem, runtime and "built on" date.
- As a user, I click a building to see my code, complexity and learnings.
- As a user, I click a line to see why one concept led to another.
- As a user, I select two buildings and see the learning path highlighted.
- As a user, I click a ghost building to open the suggested next problem.
- As a user, I watch a ~20s time-lapse of my city growing.

### Improve
- As a user, I re-solve a problem and see an improvement line (e.g. O(n²) → O(n)).
- As a user, I see before/after story text on upgraded buildings.

### Share and social
- As a user, I share a public city link with a preview card (LinkedIn, X).
- As a user, I visit friends' cities and leave a cheer.
- As a user, I see a weekly leaderboard and "city of the week".

### Motivation
- As a user, I earn badges (first solve, 7-day streak, beat benchmark, no hints).
- As a user, I get daily challenges that grow my city.
- As a user, skipped days make my city "sleep" rather than collapse.

## 8. Functional Requirements

### 8.1 Problem and Editor
| ID | Requirement | Priority |
|---|---|---|
| F1 | Problem list filterable by topic and difficulty | P0 |
| F2 | Browser code editor (Monaco), JS and Python | P0 |
| F3 | Run against sample tests; Submit against all tests | P0 |
| F4 | Show per-test pass/fail, runtime, memory | P0 |

### 8.2 Judging and Scoring
| ID | Requirement | Priority |
|---|---|---|
| F5 | Sandboxed execution via Judge0 or Piston | P0 |
| F6 | Correctness: all test cases must pass | P0 |
| F7 | Performance compared to benchmark solution | P0 |
| F8 | Tier thresholds: Hut (passes), House (≤3x), Tower (≤1.5x), Skyscraper (matches), Landmark (beats) | P0 |
| F9 | Fair scoring via repeated runs or operation counts | P1 |

### 8.3 City
| ID | Requirement | Priority |
|---|---|---|
| F10 | Create building on first passing solve | P0 |
| F11 | Upgrade building when tier improves; store best submission | P0 |
| F12 | Concept lines (fixed graph) rendered between related buildings | P0 |
| F13 | Improvement line created on tier upgrade, labeled with complexity change | P1 |
| F14 | Line color: grey (none), green (upgrade), gold (optimal) | P1 |
| F15 | Line thickness reflects reuse of earlier concept in later solves | P2 |
| F16 | Pulse animation along connected line on solve | P2 |
| F17 | Ghost buildings with dotted lines for suggested next problems | P1 |
| F18 | Districts by topic with mastery bar; fog on unsolved areas | P2 |
| F19 | Day/night cycle: recent solves lit | P2 |

### 8.4 Exploration
| ID | Requirement | Priority |
|---|---|---|
| F20 | Tooltip on hover; detail panel on click | P0 |
| F21 | Learning path highlight between two selected buildings | P2 |
| F22 | Time-lapse replay (~20s) | P1 |
| F23 | Encouraging feedback: confetti, district unlocks, gentle nudges | P1 |

### 8.5 Auth and Profile
| ID | Requirement | Priority |
|---|---|---|
| F24 | GitHub login | P0 |
| F25 | Public profile page with city | P1 |
| F26 | Streak tracking | P1 |

### 8.6 Sharing and Social
| ID | Requirement | Priority |
|---|---|---|
| F27 | Public city URL with server-rendered OG image | P1 |
| F28 | Shareable city image download | P2 |
| F29 | Visit friend's city, leave a cheer | P2 |
| F30 | Weekly leaderboard, city of the week | P2 |
| F31 | Badges and trophy hall; rare landmarks | P2 |
| F32 | Daily challenge | P2 |

## 9. Experience Principles

1. **Reward, not stats page.** Exploring should feel like discovery.
2. **Never punish.** City sleeps, never collapses.
3. **Show built before missing.** Lead with achievements, then gaps.
4. **Optimization is the hero.** Tiers and improvement lines celebrate better solutions.

## 10. Scope by Release

| Release | Contents |
|---|---|
| **MVP** | 10 problems, 10 buildings, concept lines, run-and-score, JS + Python, GitHub login |
| **Growth** | Efficiency tiers, improvement lines, saved progress, ghost buildings |
| **Sharing** | Public city pages, time-lapse, OG share cards |
| **Community** | Districts, streaks, leaderboards, cheers, more problems and themes |

## 11. Risks and Mitigations

| Risk | Mitigation |
|---|---|
| Sandboxing is hard | Use Judge0/Piston; never roll your own |
| Scope creep | 15–20 polished problems beat a huge library |
| Content rights | Original or classic algorithm problems only |
| Unfair runtime scoring | Repeated measurements or operation counts |
| Empty city feels dull early | Seed concept lines/ghost buildings from first visit |

## 12. Open Questions

- Benchmark runtime: per-language or normalized operation count?
- Tier thresholds: fixed ratios or per-problem tuned?
- Are hints allowed in v1 (needed for "no hints" badge)?
- Is the leaderboard score based on tiers, streaks or both?
- Privacy: can users hide code on public city pages?

## 13. Portfolio Value

Demonstrates product thinking, UI/UX, data visualization, backend and sandboxed execution in one project. Strong demo: time-lapse GIF of a city growing. Deploy live, add tests and CI, write a case study.
