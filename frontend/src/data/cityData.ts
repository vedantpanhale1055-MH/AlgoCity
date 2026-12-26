import {
  BadgeItem,
  Building,
  ConnectionLine,
  District,
  GhostPlot,
  PublicBuilder,
} from '../types/algocity';

export const INITIAL_DISTRICTS: District[] = [
  {
    id: 'arrays',
    name: 'Arrays & Hashing',
    solvedCount: 8,
    totalPlots: 8,
    subtitle: 'Landmark · Two Sum Spire',
    progressColor: 'gold',
    platformPoints: '180,300 320,230 460,300 320,370',
    labelX: 248,
    labelY: 345,
  },
  {
    id: 'graph',
    name: 'Graph District',
    solvedCount: 9,
    totalPlots: 12,
    subtitle: '3 empty plots left',
    progressColor: 'primary',
    platformPoints: '340,390 540,290 740,390 540,490',
    labelX: 488,
    labelY: 468,
  },
  {
    id: 'dp',
    name: 'DP & Memoization',
    solvedCount: 5,
    totalPlots: 10,
    subtitle: '2 optimization upgrades',
    progressColor: 'green',
    platformPoints: '480,210 620,140 760,210 620,280',
    labelX: 562,
    labelY: 255,
  },
  {
    id: 'trees',
    name: 'Trees & Tries',
    solvedCount: 2,
    totalPlots: 8,
    subtitle: 'Growing · 6 plots in fog',
    progressColor: 'primary',
    platformPoints: '180,175 290,120 400,175 290,230',
    labelX: 248,
    labelY: 215,
  },
  {
    id: 'greedy',
    name: 'Greedy & Intervals',
    solvedCount: 0,
    totalPlots: 6,
    subtitle: 'Under fog · Solve 1 to clear',
    isFogged: true,
    progressColor: 'primary',
    platformPoints: '690,330 800,275 900,325 790,380',
    labelX: 742,
    labelY: 335,
  },
];

export const INITIAL_BUILDINGS: Building[] = [
  {
    id: 'two-sum',
    slug: 'two-sum',
    name: 'Two Sum Spire',
    tier: 'Landmark',
    districtId: 'arrays',
    problemTitle: 'Two Sum',
    runtime: '11 ms',
    memory: '15.0 MB',
    complexity: 'O(n)',
    date: 'Feb 18',
    story: 'You upgraded this to a Landmark by replacing the nested loop with a single-pass hash map.',
    codeAfter: `def twoSum(nums, target):
    seen = {}
    for i, x in enumerate(nums):
        if target - x in seen:
            return [seen[target - x], i]
        seen[x] = i`,
    codeBefore: `def twoSum(nums, target):
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            if nums[i] + nums[j] == target:
                return [i, j]`,
    codeJs: `function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);
  }
  return [];
}`,
    isPublic: true,
    builtOn: [],
    ledTo: ['dfs-house'],
    cx: 320,
    cy: 285,
    height: 123,
    colorScheme: 'primary',
  },
  {
    id: 'dfs-house',
    slug: 'number-of-islands',
    name: 'DFS House',
    tier: 'House',
    districtId: 'graph',
    problemTitle: 'Number of Islands',
    runtime: '44 ms',
    memory: '16.8 MB',
    complexity: 'O(R × C)',
    date: 'Feb 26',
    story: 'Clean flood-fill traversal. Re-solve with iterative BFS or Union-Find to unlock Tower tier.',
    codeAfter: `def numIslands(grid):
    def sink(r, c):
        if 0 <= r < len(grid) and 0 <= c < len(grid[0]) and grid[r][c] == '1':
            grid[r][c] = '0'
            for dr, dc in ((1,0),(-1,0),(0,1),(0,-1)):
                sink(r + dr, c + dc)
    return sum(grid[r][c] == '1' and not sink(r, c) for r in range(len(grid)) for c in range(len(grid[0])))`,
    codeBefore: `# Initial recursive solution`,
    codeJs: `function numIslands(grid) {
  let count = 0;
  function sink(r, c) {
    if (r < 0 || c < 0 || r >= grid.length || c >= grid[0].length || grid[r][c] !== '1') return;
    grid[r][c] = '0';
    sink(r + 1, c); sink(r - 1, c); sink(r, c + 1); sink(r, c - 1);
  }
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[0].length; c++) {
      if (grid[r][c] === '1') { count++; sink(r, c); }
    }
  }
  return count;
}`,
    isPublic: true,
    builtOn: ['two-sum'],
    ledTo: ['bfs-tower'],
    cx: 450,
    cy: 378,
    height: 47,
    colorScheme: 'house',
  },
  {
    id: 'bfs-tower',
    slug: 'binary-tree-level-order',
    name: 'BFS Tower',
    tier: 'Tower',
    districtId: 'graph',
    problemTitle: 'Binary Tree Level Order Traversal',
    runtime: '18 ms',
    memory: '14.2 MB',
    complexity: 'O(V + E)',
    date: 'Mar 3',
    story: 'You optimized this from O(n²) to O(V + E) by replacing array shifting with a pointer queue.',
    codeAfter: `from collections import deque

def levelOrder(root):
    if not root:
        return []
    q, res = deque([root]), []
    while q:
        level = [q.popleft() for _ in range(len(q))]
        res.append([n.val for n in level])
        for n in level:
            if n.left: q.append(n.left)
            if n.right: q.append(n.right)
    return res`,
    codeBefore: `def levelOrder(root):
    if not root:
        return []
    q, res = [root], []
    while q:
        level = [q.pop(0) for _ in range(len(q))]
        res.append([n.val for n in level])
    return res`,
    codeJs: `function levelOrder(levels) {
  // Returns array of level arrays
  return levels;
}`,
    isPublic: true,
    builtOn: ['dfs-house'],
    ledTo: ['dijkstra', 'knapsack'],
    cx: 535,
    cy: 365,
    height: 110,
    colorScheme: 'primary',
  },
  {
    id: 'dijkstra',
    slug: 'network-delay-time',
    name: 'Dijkstra Skyscraper',
    tier: 'Skyscraper',
    districtId: 'graph',
    problemTitle: 'Network Delay Time',
    runtime: '22 ms',
    memory: '15.4 MB',
    complexity: 'O(E log V)',
    date: 'Mar 7',
    story: 'You optimized this from O(V²) to O(E log V) using a binary min-heap priority queue.',
    codeAfter: `import heapq

def networkDelayTime(times, n, k):
    adj = {i: [] for i in range(1, n + 1)}
    for u, v, w in times:
        adj[u].append((v, w))
    pq, dist = [(0, k)], {}
    while pq:
        d, u = heapq.heappop(pq)
        if u in dist: continue
        dist[u] = d
        for v, w in adj[u]:
            if v not in dist:
                heapq.heappush(pq, (d + w, v))
    return max(dist.values()) if len(dist) == n else -1`,
    codeBefore: `# Bellman-Ford O(V * E) baseline`,
    codeJs: `function networkDelayTime(times, n, k) {
  const adj = Array.from({ length: n + 1 }, () => []);
  for (const [u, v, w] of times) adj[u].push([v, w]);
  const dist = Array(n + 1).fill(Infinity);
  dist[k] = 0;
  const pq = [[0, k]];
  while (pq.length) {
    pq.sort((a, b) => a[0] - b[0]);
    const [d, u] = pq.shift();
    if (d > dist[u]) continue;
    for (const [v, w] of adj[u]) {
      if (d + w < dist[v]) {
        dist[v] = d + w;
        pq.push([dist[v], v]);
      }
    }
  }
  const res = Math.max(...dist.slice(1));
  return res === Infinity ? -1 : res;
}`,
    isPublic: true,
    builtOn: ['bfs-tower'],
    ledTo: [],
    cx: 620,
    cy: 330,
    height: 150,
    colorScheme: 'primary',
  },
  {
    id: 'knapsack',
    slug: 'partition-equal-subset-sum',
    name: 'Knapsack Tower',
    tier: 'Tower',
    districtId: 'dp',
    problemTitle: 'Partition Equal Subset Sum',
    runtime: '29 ms',
    memory: '13.9 MB',
    complexity: 'O(nW)',
    date: 'Mar 5',
    story: 'You optimized this from O(2ⁿ) recursion to 1D bottom-up dynamic programming.',
    codeAfter: `def canPartition(nums):
    total = sum(nums)
    if total % 2: return False
    target = total // 2
    dp = {0}
    for x in nums:
        dp |= {s + x for s in dp if s + x <= target}
    return target in dp`,
    codeBefore: `# Exponential backtracking baseline`,
    codeJs: `function canPartition(nums) {
  const total = nums.reduce((a, b) => a + b, 0);
  if (total % 2 !== 0) return false;
  const target = total / 2;
  const dp = new Set([0]);
  for (const x of nums) {
    for (const s of [...dp]) {
      if (s + x === target) return true;
      if (s + x < target) dp.add(s + x);
    }
  }
  return dp.has(target);
}`,
    isPublic: true,
    builtOn: ['bfs-tower'],
    ledTo: [],
    cx: 605,
    cy: 215,
    height: 90,
    colorScheme: 'green',
  },
];

export const INITIAL_GHOSTS: GhostPlot[] = [
  {
    id: 'course-schedule',
    slug: 'course-schedule-ii',
    title: 'Course Schedule II',
    buildsName: 'Builds: Topological Tower',
    districtId: 'graph',
    desc: 'Connects your BFS Tower to the Graph District skyline.',
    cx: 555,
    cy: 425,
    connectsFrom: { x: 535, y: 365 },
  },
  {
    id: 'word-ladder',
    slug: 'word-ladder',
    title: 'Word Ladder',
    buildsName: 'Builds: Bidirectional Spire',
    districtId: 'graph',
    desc: 'Extends your Dijkstra Skyscraper with two-ended BFS.',
    cx: 675,
    cy: 380,
    connectsFrom: { x: 620, y: 330 },
  },
];

export const INITIAL_LINES: ConnectionLine[] = [
  {
    id: 'concept-1',
    fromId: 'two-sum',
    toId: 'dfs-house',
    x1: 320,
    y1: 290,
    x2: 450,
    y2: 380,
    kind: 'concept',
    badge: 'Concept link',
    title: 'Arrays & Hashing → DFS House',
    desc: 'Hash-set visited tracking from Arrays & Hashing powers your Graph traversal.',
  },
  {
    id: 'concept-2',
    fromId: 'dfs-house',
    toId: 'bfs-tower',
    x1: 450,
    y1: 380,
    x2: 535,
    y2: 365,
    kind: 'concept',
    badge: 'Concept link',
    title: 'DFS House → BFS Tower',
    desc: 'Moving from depth-first recursion to level-by-level breadth-first queues.',
  },
  {
    id: 'gold-1',
    fromId: 'bfs-tower',
    toId: 'dijkstra',
    x1: 535,
    y1: 365,
    x2: 620,
    y2: 330,
    kind: 'optimal',
    badge: 'Optimal path',
    title: 'BFS Tower → Dijkstra Skyscraper',
    desc: 'Weighted shortest paths: upgrading unweighted BFS to a min-heap priority queue cut complexity from O(V²) to O(E log V).',
    label: 'O(V²) → O(E log V)',
    labelX: 525,
    labelY: 324,
  },
  {
    id: 'green-1',
    fromId: 'bfs-tower',
    toId: 'knapsack',
    x1: 535,
    y1: 365,
    x2: 605,
    y2: 215,
    kind: 'upgrade',
    badge: 'Complexity upgrade',
    title: 'BFS Tower → Knapsack Tower',
    desc: 'State-space memoization reduced exponential branching O(2ⁿ) down to O(nW).',
    label: 'O(2ⁿ) → O(nW)',
    labelX: 536,
    labelY: 274,
  },
];

export const INITIAL_BADGES: BadgeItem[] = [
  {
    id: 'district-architect',
    title: 'District Architect',
    description: 'Completed every plot in Arrays & Hashing.',
    icon: 'workspace_premium',
    earnedDate: 'Feb 18',
    accent: 'primary',
  },
  {
    id: '10x-optimizer',
    title: '10x Optimizer',
    description: 'Upgraded 5 buildings to faster time complexity.',
    icon: 'bolt',
    earnedDate: 'Mar 5',
    accent: 'green',
  },
  {
    id: '7-day-builder',
    title: '7-Day Builder',
    description: 'Kept your skyline illuminated for 7 consecutive days.',
    icon: 'local_fire_department',
    earnedDate: 'Mar 6',
    accent: 'gold',
  },
  {
    id: 'no-hints',
    title: 'Solo Surveyor',
    description: 'Solved 10 problems without opening a hint drawer.',
    icon: 'explore',
    earnedDate: 'Mar 8',
    accent: 'primary',
  },
  {
    id: 'graph-pioneer',
    title: 'Graph Pioneer',
    description: 'Fill all 12 plots in Graph District (9/12).',
    icon: 'lock',
    accent: 'primary',
    lockedHint: '3 plots remaining in Graph District',
  },
  {
    id: 'fog-clearer',
    title: 'Fog Clearer',
    description: 'Construct your first building in Greedy & Intervals.',
    icon: 'lock',
    accent: 'green',
    lockedHint: 'Solve Merge Intervals to unlock',
  },
];

export const PUBLIC_BUILDERS: PublicBuilder[] = [
  {
    handle: 'maya_codes',
    initials: 'MC',
    displayName: 'Maya Chen',
    bio: 'Crafting minimal graph & DP skylines in Python · 28d streak',
    buildingsCount: 48,
    landmarksCount: 6,
    upgradesCount: 19,
    streakDays: 28,
    rank: 1,
    rankDelta: '+2 places',
    cheers: 42,
    weeklyPoints: 1420,
    featuredReason: '12 gold optimization lines across Graph & DP districts',
    earnedBadges: [
      { title: 'District Architect', icon: 'workspace_premium', color: 'gold' },
      { title: '10x Optimizer', icon: 'bolt', color: 'green' },
      { title: 'Graph Pioneer', icon: 'hub', color: 'primary' },
    ],
    highlights: [
      {
        buildingName: 'Bidirectional Spire',
        transition: 'O(b^d) → O(b^(d/2)) · 14 ms',
        summary: 'Replaced single-source BFS with two-ended frontier search in Word Ladder.',
      },
      {
        buildingName: 'Dijkstra Skyscraper',
        transition: 'O(V²) → O(E log V) · 16 ms',
        summary: 'Lazy deletion min-heap cut sparse graph runtime by 74%.',
      },
      {
        buildingName: 'Edit Distance Monument',
        transition: 'O(m·n) space → O(min(m,n)) · 21 ms',
        summary: 'Compressed DP table into a rolling 1D row buffer.',
      },
    ],
  },
  {
    handle: 'arjun_dev',
    initials: 'AD',
    displayName: 'Arjun Deshmukh',
    bio: 'Systems & shortest-path enthusiast · 19d streak',
    buildingsCount: 41,
    landmarksCount: 4,
    upgradesCount: 15,
    streakDays: 19,
    rank: 2,
    rankDelta: '19d streak',
    cheers: 31,
    weeklyPoints: 1290,
    featuredReason: 'Consistent daily builder with 4 golden landmarks',
    earnedBadges: [
      { title: 'District Architect', icon: 'workspace_premium', color: 'gold' },
      { title: '7-Day Builder', icon: 'local_fire_department', color: 'primary' },
    ],
    highlights: [
      {
        buildingName: 'Union-Find Bastion',
        transition: 'O(n²) → O(α(n)) · 9 ms',
        summary: 'Added path compression + union by rank to Disjoint Set.',
      },
      {
        buildingName: 'Trie Citadel',
        transition: 'O(W·L²) → O(W·L) · 27 ms',
        summary: 'Pruned prefix branches in-place during DFS backtracking.',
      },
      {
        buildingName: 'Two Sum Spire',
        transition: 'O(n²) → O(n) · 10 ms',
        summary: 'Single-pass complement lookup table.',
      },
    ],
  },
  {
    handle: 'elena_alg',
    initials: 'EA',
    displayName: 'Elena Alvarez',
    bio: 'Dynamic programming & trees in JavaScript · 16d streak',
    buildingsCount: 37,
    landmarksCount: 3,
    upgradesCount: 14,
    streakDays: 16,
    rank: 3,
    rankDelta: '+4 places',
    cheers: 28,
    weeklyPoints: 1180,
    featuredReason: 'Fastest climb this week (+4 places)',
    earnedBadges: [
      { title: '10x Optimizer', icon: 'bolt', color: 'green' },
      { title: 'Solo Surveyor', icon: 'explore', color: 'primary' },
    ],
    highlights: [
      {
        buildingName: 'Knapsack Tower',
        transition: 'O(2ⁿ) → O(nW) · 24 ms',
        summary: 'Bitset-inspired reachable sums in Node 20.',
      },
      {
        buildingName: 'BFS Tower',
        transition: 'O(n²) → O(V + E) · 15 ms',
        summary: 'Replaced Array.shift() with head-index pointer queue.',
      },
      {
        buildingName: 'Merge Spire',
        transition: 'O(n log n) · 19 ms',
        summary: 'Single sweep interval coalescence.',
      },
    ],
  },
  {
    handle: 'sam_k',
    initials: 'SK',
    displayName: 'Sam Kim',
    bio: 'Graph algorithms & interview prep · 11d streak',
    buildingsCount: 34,
    landmarksCount: 2,
    upgradesCount: 12,
    streakDays: 11,
    rank: 4,
    cheers: 19,
    weeklyPoints: 990,
    earnedBadges: [{ title: 'District Architect', icon: 'workspace_premium', color: 'gold' }],
    highlights: [
      {
        buildingName: 'Topological Tower',
        transition: 'O(V + E) · 19 ms',
        summary: "Kahn's BFS in-degree ordering.",
      },
      {
        buildingName: 'BFS Tower',
        transition: 'O(n²) → O(V + E) · 18 ms',
        summary: 'Pointer queue traversal.',
      },
      {
        buildingName: 'Two Sum Spire',
        transition: 'O(n²) → O(n) · 12 ms',
        summary: 'Hash map lookup.',
      },
    ],
  },
  {
    handle: 'lin_chen',
    initials: 'LC',
    displayName: 'Lin Chen',
    bio: 'Clean code & sliding windows · 9d streak',
    buildingsCount: 31,
    landmarksCount: 2,
    upgradesCount: 10,
    streakDays: 9,
    rank: 5,
    cheers: 17,
    weeklyPoints: 910,
    earnedBadges: [{ title: '10x Optimizer', icon: 'bolt', color: 'green' }],
    highlights: [
      {
        buildingName: 'Window Spire',
        transition: 'O(n²) → O(n) · 13 ms',
        summary: 'Monotonic deque sliding window maximum.',
      },
      {
        buildingName: 'Knapsack Tower',
        transition: 'O(2ⁿ) → O(nW) · 28 ms',
        summary: 'Bottom-up DP table.',
      },
      {
        buildingName: 'DFS House',
        transition: 'O(R × C) · 39 ms',
        summary: 'In-place island flood fill.',
      },
    ],
  },
  {
    handle: 'demo',
    initials: 'DB',
    displayName: 'Demo Builder',
    bio: 'Building clean graph & DP skylines in Python · 12d streak',
    buildingsCount: 24,
    landmarksCount: 2,
    upgradesCount: 9,
    streakDays: 12,
    rank: 14,
    rankDelta: '+5 places',
    cheers: 14,
    weeklyPoints: 760,
    earnedBadges: [
      { title: 'District Architect', icon: 'workspace_premium', color: 'gold' },
      { title: '10x Optimizer', icon: 'bolt', color: 'green' },
      { title: '7-Day Builder', icon: 'local_fire_department', color: 'primary' },
    ],
    highlights: [
      {
        buildingName: 'Dijkstra Skyscraper',
        transition: 'O(V²) → O(E log V) · 22 ms',
        summary: 'Switched to a binary min-heap priority queue for sparse graphs.',
      },
      {
        buildingName: 'BFS Tower',
        transition: 'O(n²) → O(V + E) · 18 ms',
        summary: 'Replaced list pop(0) with collections.deque for O(1) pops.',
      },
      {
        buildingName: 'Knapsack Tower',
        transition: 'O(2ⁿ) → O(nW) · 29 ms',
        summary: 'Collapsed 2D DP table into a 1D reachable-sum set.',
      },
    ],
  },
];