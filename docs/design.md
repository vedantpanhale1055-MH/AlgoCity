# AlgoCity — Design Document (Per Page)

**Author:** Vedant Panhale
**Status:** Draft v1
**Companion:** prd.md, trd.md

---

## 1. Design Principles

1. **Reward, not report.** Every screen should feel like discovery.
2. **Never punish.** Inactivity = the city sleeps. Use warm, encouraging copy.
3. **Built before missing.** Show achievements first, gaps second.
4. **Optimization is the hero.** Tiers, gold lines and before/after stories get the spotlight.
5. **Calm density.** Code and data stay readable; the city carries the delight.

## 2. Visual System

### Color
| Token | Use | Light | Dark (night) |
|---|---|---|---|
| `--bg` | App background | #F6F7FB | #0E1220 |
| `--surface` | Cards, panels | #FFFFFF | #171C2E |
| `--text` | Primary text | #151826 | #E8EAF3 |
| `--muted` | Secondary text | #667089 | #8E97B3 |
| `--accent` | Primary actions | #5B6CFF | #7B88FF |
| `--grey-line` | No improvement | #9AA3B8 | #5A647E |
| `--green-line` | Upgrade | #2EB872 | #3DD68C |
| `--gold-line` | Optimal | #E8A317 | #FFC947 |
| `--fog` | Unsolved area | #D9DEEA @ 70% | #232A40 @ 80% |
| `--window-lit` | Recently solved glow | #FFD66B | #FFD66B |

### Tier visuals
| Tier | Shape | Notes |
|---|---|---|
| Hut | Small, single-story | Muted palette |
| House | Two-story | Warm roof |
| Tower | Tall, narrow | Accent trim |
| Skyscraper | Tall, multi-window | Glass look |
| Landmark | Unique silhouette + gold crown | Particle shimmer |

### Typography
- UI: Inter (400/500/600)
- Code/metrics: JetBrains Mono
- Scale: 12 / 14 / 16 / 20 / 28 / 40

### Spacing and shape
- 4px base grid; radius 8 (inputs), 12 (cards), 16 (panels)
- Elevation: subtle shadow on cards; panels slide over the city rather than replace it

### Motion
- Building spawn: scale + settle (400ms ease-out)
- Line draw: stroke-dash reveal (600ms)
- Pulse: 1.2s travel along line
- Confetti: milestones only (max 1.5s)
- Respect `prefers-reduced-motion`: replace with fades

### Global components
Top nav (Logo, Problems, My City, Daily, Leaderboard, Profile), toast, modal, tooltip, tier badge, line legend, empty state, skeleton loader.

---

## 2. Page Specifications

### P1. Landing (`/`)

**Purpose:** Explain the idea in 10 seconds; drive login.

**Layout**
- Hero: headline "Build a city from your code." + subline + **Sign in with GitHub** button
- Hero visual: looping miniature city (buildings rise, lines pulse)
- Section "How it works" (3 steps: Solve → Build → Share)
- Section "Not a checklist. A skyline." (before/after: "312 solved" vs a city)
- Sample public city embed + "See a live city" link
- Footer: GitHub, about

**States:** logged-in users see "Go to my city" instead of sign-in.

---

### P2. Onboarding (first login)

**Purpose:** Get to first building fast.

**Flow:** Welcome → pick language (JS/Python) → optional goal (interview prep / learning) → drops into starter problem.

**Layout:** Single centered card, progress dots (3), skip allowed.
**Empty city preview:** a small plot with fog and 1–2 ghost buildings so the city never looks blank.

---

### P3. Problem List (`/problems`)

**Purpose:** Choose what to build next.

**Layout**
- Left: filters (topic/district, difficulty, solved/unsolved)
- Main: grid/list of problem cards
- Right (optional): "Recommended next" with ghost building preview

**Problem card:** title, topic chip, difficulty, status (unsolved / building tier icon), "Builds: BFS Tower" hint.

**States:** empty filter result, loading skeletons.

---

### P4. Problem Workspace (`/problems/[slug]`)

**Purpose:** Read, code, run, score.

**Layout (desktop, 3 zones)**
```
┌───────────────┬──────────────────────────┐
│ Statement     │ Monaco editor            │
│ Examples      │ [Language ▼] [Run][Submit]│
│ Constraints   ├──────────────────────────┤
│ Hints (toggle)│ Results panel            │
│ "You'll build │ Tests · Runtime · Memory │
│  a BFS Tower" │ Tier preview             │
└───────────────┴──────────────────────────┘
```
- Resizable split; tabs on mobile (Statement / Code / Results).
- Results panel: per-test pass/fail rows, runtime and memory vs benchmark bar, tier meter showing thresholds (Hut → Landmark).
- Hints: collapsed; using one disables "no hints" badge (warn first).

**On accepted submit:** results panel shows tier + "Building constructed!" and a **View in city** button; inline mini-animation of the building spawning.

**On improvement:** shows before → after card ("O(n²) → O(n)") with green/gold line preview.

**Error states:** wrong answer (show failing case), runtime error (stack), TLE, judge unavailable (retry). Copy is supportive: "Close — one case left."

---

### P5. My City (`/city`)

**Purpose:** The core experience. Explore, feel progress, plan next.

**Layout**
```
┌─────────────────────────────────────────────┐
│ Header: Your City · stats · [Replay][Share] │
├───────────┬─────────────────────┬───────────┤
│ Districts │   City canvas       │ Detail    │
│ + mastery │  (pan / zoom)       │ panel     │
│ bars      │                     │ (on select)│
│ Legend    │      minimap        │           │
└───────────┴─────────────────────┴───────────┘
```

**Canvas elements**
- Buildings by tier, labeled on zoom
- Concept lines (solid, thin), improvement lines (colored, labeled with complexity change)
- Ghost buildings with dotted lines
- Fog over unsolved districts
- Day/night: recent solves lit

**Interactions**
- Hover: tooltip (problem, runtime, built on)
- Click building: detail panel (see P6)
- Click line: popover explaining why concept A led to B, or before/after for improvements
- Select two buildings: learning path highlights, others dim
- Click ghost: preview card + "Open problem"
- Pan/zoom, minimap, keyboard navigation between buildings

**Header chips:** buildings count, improvement lines, current streak, "3 empty plots left in Graph District" nudge.

**Empty/new state:** small plot, fog, two ghosts, friendly prompt "Solve your first problem to place a building."

**Sleep state:** after missed days, windows dim and a soft "Your city is resting. Welcome back!" banner; no loss of buildings.

---

### P6. Building Detail Panel (inside P5)

**Content**
- Title: building name + tier badge
- Problem link
- Metrics: runtime, memory, complexity, solved date
- **Story:** "You optimized this from O(n²) to O(n)" with before/after toggle (code diff)
- Code viewer (read-only, copy button)
- "Built on" connections (concept parents) and "Led to" (children)
- Actions: Re-solve to upgrade, Open problem, Toggle code visibility (public/private)

---

### P7. Time-lapse Replay (modal/overlay on P5)

**Purpose:** "Watch my city grow" in ~20s.

**Layout:** Full-canvas overlay; bottom control bar (play/pause, scrub timeline, speed, close); date ticker top-left; caption bubbles for milestones.
**End card:** summary stats + **Share** and **Download GIF** (later).

---

### P8. Public City (`/u/[handle]`)

**Purpose:** Shareable portfolio page and recruiter view.

**Layout**
- Header: avatar, handle, tagline, streak, buildings, landmarks, badges strip
- Large read-only city canvas (same interactions; code shown only if user made it public)
- Highlights row: top 3 optimizations (before → after)
- Visitor actions: **Leave a cheer**, **Copy link**, **Share to LinkedIn / X**
- CTA for visitors not logged in: "Build your own city"

**Meta:** OG card (1200×630): city snapshot, handle, key stats.

---

### P9. Daily Challenge (`/daily`)

**Layout:** Today's problem card, streak calendar, reward preview ("Grows the Graph district"), countdown to next challenge.
**After solve:** streak increment animation, city nudge.

---

### P10. Leaderboard (`/leaderboard`)

**Layout:** Tabs (Weekly / City of the Week). Top-3 podium with mini city thumbnails; ranked list below; "You" row pinned. Click row → public city.
**Tone:** celebrate climbers ("+5 places"), never shame low ranks.

---

### P11. Badges / Trophy Hall (`/badges`)

**Layout:** Grid of badges (earned in color, locked in outline with how-to-earn). Rare landmarks section. Each badge opens a detail modal with earned date.

---

### P12. Profile and Settings (`/settings`)

**Sections:** Account (GitHub), Preferred language, Privacy (default code visibility, public city on/off), Notifications (daily reminder), Delete account.

---

### P13. Share Dialog (modal, from P5/P8)

**Content:** Link with copy button, preview of OG card, buttons for LinkedIn and X, "Download city image", toggle to include/exclude code.

---

### P14. System Pages

- **404:** a lost plot with fog; "This street doesn't exist yet" + back to city.
- **Error/Judge down:** friendly message, retry.
- **Loading:** skeleton city silhouette.

---

## 3. Responsive Behavior

| Breakpoint | Changes |
|---|---|
| ≥1280 | Full 3-column city layout |
| 768–1279 | Districts collapse to a drawer; detail panel overlays |
| <768 | City is full-screen with bottom sheet for details; workspace uses tabs; replay controls simplified |

## 4. Accessibility

- WCAG AA contrast in both themes
- Keyboard: Tab through buildings, Enter opens detail, arrow keys move along lines
- Screen reader: buildings expose "BFS Tower, Tower tier, solved Mar 3"
- Do not rely on color alone for lines (add labels/patterns)
- Reduced-motion alternatives for pulse, confetti, replay

## 5. Copy and Tone

- Encouraging, concrete, never guilt-based.
- Examples: "Nice — your BFS Tower just got taller." / "Your city is resting. Welcome back." / "3 empty plots left in Graph District."

## 6. Page-to-Feature Map

| Page | PRD features |
|---|---|
| P3–P4 | F1–F9 |
| P5–P7 | F10–F23 |
| P8, P13 | F25, F27–F29 |
| P9–P11 | F30–F32 |
| Landing/Onboarding/Settings | F24–F26 |
