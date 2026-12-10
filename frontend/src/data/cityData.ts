import {
  BadgeItem,
  Building,
  ConnectionLine,
  District,
  GhostPlot,
  Problem,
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

export const PROBLEMS: Problem[] = [
  {
    slug: 'course-schedule-ii',
    title: 'Course Schedule II',
    difficulty: 'Medium',
    districtId: 'graph',
    districtName: 'Graph District',
    topicTag: 'Topological Sort',
    shortDesc: 'Find a valid topological ordering of courses given prerequisite pairs.',
    statement:
      'There are a total of numCourses courses you have to take, labeled from 0 to numCourses - 1. Given an array prerequisites where [a, b] means you must take b before a, return any valid ordering of courses. If it is impossible to finish all courses, return an empty array.',
    exampleInput: 'numCourses = 4, prerequisites = [[1,0],[2,0],[3,1],[3,2]]',
    exampleOutput: '[0, 2, 1, 3]',
    constraints: ['1 <= numCourses <= 2000', '0 <= prerequisites.length <= numCourses * (numCourses - 1)'],
    hint: 'Track in-degrees for each node and start a BFS queue with all courses that have in-degree 0.',
    buildsName: 'Topological Tower',
    buildingId: 'topological-tower',
    targetTier: 'Tower',
    fnNamePy: 'findOrder',
    fnNameJs: 'findOrder',
    totalJudgeCases: 45,
    starterPython: `from collections import deque

def findOrder(numCourses: int, prerequisites: list[list[int]]) -> list[int]:
    adj = [[] for _ in range(numCourses)]
    indeg = [0] * numCourses
    for a, b in prerequisites:
        adj[b].append(a)
        indeg[a] += 1

    q = deque(i for i in range(numCourses) if indeg[i] == 0)
    order = []
    while q:
        u = q.popleft()
        order.append(u)
        for v in adj[u]:
            indeg[v] -= 1
            if indeg[v] == 0:
                q.append(v)
    return order if len(order) == numCourses else []`,
    optimalPython: `from collections import deque

def findOrder(numCourses: int, prerequisites: list[list[int]]) -> list[int]:
    adj = [[] for _ in range(numCourses)]
    indeg = [0] * numCourses
    for a, b in prerequisites:
        adj[b].append(a)
        indeg[a] += 1

    q = deque(i for i in range(numCourses) if indeg[i] == 0)
    order = []
    while q:
        u = q.popleft()
        order.append(u)
        for v in adj[u]:
            indeg[v] -= 1
            if indeg[v] == 0:
                q.append(v)
    return order if len(order) == numCourses else []`,
    starterJs: `function findOrder(numCourses, prerequisites) {
  const adj = Array.from({ length: numCourses }, () => []);
  const indeg = Array(numCourses).fill(0);
  for (const [a, b] of prerequisites) {
    adj[b].push(a);
    indeg[a]++;
  }
  const q = [];
  for (let i = 0; i < numCourses; i++) {
    if (indeg[i] === 0) q.push(i);
  }
  const order = [];
  let head = 0;
  while (head < q.length) {
    const u = q[head++];
    order.push(u);
    for (const v of adj[u]) {
      if (--indeg[v] === 0) q.push(v);
    }
  }
  return order.length === numCourses ? order : [];
}`,
    optimalJs: `function findOrder(numCourses, prerequisites) {
  const adj = Array.from({ length: numCourses }, () => []);
  const indeg = Array(numCourses).fill(0);
  for (const [a, b] of prerequisites) {
    adj[b].push(a);
    indeg[a]++;
  }
  const q = [];
  for (let i = 0; i < numCourses; i++) {
    if (indeg[i] === 0) q.push(i);
  }
  const order = [];
  let head = 0;
  while (head < q.length) {
    const u = q[head++];
    order.push(u);
    for (const v of adj[u]) {
      if (--indeg[v] === 0) q.push(v);
    }
  }
  return order.length === numCourses ? order : [];
}`,
    testCases: [
      {
        label: 'Case 1 · Diamond DAG',
        inputDisplay: '4, [[1,0],[2,0],[3,1],[3,2]]',
        args: [4, [[1, 0], [2, 0], [3, 1], [3, 2]]],
        expectedDisplay: '[0, 1, 2, 3] (or [0, 2, 1, 3])',
      },
      {
        label: 'Case 2 · Simple pair',
        inputDisplay: '2, [[1,0]]',
        args: [2, [[1, 0]]],
        expectedDisplay: '[0, 1]',
      },
      {
        label: 'Case 3 · Cycle detection',
        inputDisplay: '2, [[1,0],[0,1]]',
        args: [2, [[1, 0], [0, 1]]],
        expectedDisplay: '[]',
      },
    ],
  },
  {
    slug: 'binary-tree-level-order',
    title: 'Binary Tree Level Order Traversal',
    difficulty: 'Medium',
    districtId: 'graph',
    districtName: 'Graph District',
    topicTag: 'Breadth-First Search',
    shortDesc: 'Return level-by-level node values using breadth-first traversal.',
    statement:
      'Given the root of a binary tree, return the level order traversal of its nodes values (i.e., from left to right, level by level).',
    exampleInput: 'root = [3,9,20,null,null,15,7]',
    exampleOutput: '[[3],[9,20],[15,7]]',
    constraints: ['0 <= Number of nodes <= 2000', '-1000 <= Node.val <= 1000'],
    hint: 'Use a FIFO deque and measure len(q) at the start of each level.',
    buildsName: 'BFS Tower',
    buildingId: 'bfs-tower',
    targetTier: 'Skyscraper',
    fnNamePy: 'levelOrder',
    fnNameJs: 'levelOrder',
    totalJudgeCases: 34,
    starterPython: `from collections import deque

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
    optimalPython: `from collections import deque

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
    starterJs: `function levelOrder(root) {
  if (!root) return [];
  const res = [];
  const q = [root];
  let head = 0;
  while (head < q.length) {
    const size = q.length - head;
    const level = [];
    for (let i = 0; i < size; i++) {
      const node = q[head++];
      level.push(node.val);
      if (node.left) q.push(node.left);
      if (node.right) q.push(node.right);
    }
    res.push(level);
  }
  return res;
}`,
    optimalJs: `function levelOrder(root) {
  if (!root) return [];
  const res = [];
  const q = [root];
  let head = 0;
  while (head < q.length) {
    const size = q.length - head;
    const level = [];
    for (let i = 0; i < size; i++) {
      const node = q[head++];
      level.push(node.val);
      if (node.left) q.push(node.left);
      if (node.right) q.push(node.right);
    }
    res.push(level);
  }
  return res;
}`,
    testCases: [
      {
        label: 'Case 1 · Balanced levels',
        inputDisplay: '{val:3, left:{val:9}, right:{val:20, left:{val:15}, right:{val:7}}}',
        args: [{ val: 3, left: { val: 9 }, right: { val: 20, left: { val: 15 }, right: { val: 7 } } }],
        expectedDisplay: '[[3],[9,20],[15,7]]',
      },
      {
        label: 'Case 2 · Single node',
        inputDisplay: '{val:1}',
        args: [{ val: 1 }],
        expectedDisplay: '[[1]]',
      },
      {
        label: 'Case 3 · Empty tree',
        inputDisplay: 'null',
        args: [null],
        expectedDisplay: '[]',
      },
    ],
  },
  {
    slug: 'word-ladder',
    title: 'Word Ladder',
    difficulty: 'Hard',
    districtId: 'graph',
    districtName: 'Graph District',
    topicTag: 'Bidirectional BFS',
    shortDesc: 'Shortest transformation sequence from beginWord to endWord.',
    statement:
      'Given two words, beginWord and endWord, and a dictionary wordList, return the number of words in the shortest transformation sequence from beginWord to endWord, changing only one letter at a time.',
    exampleInput: 'beginWord = "hit", endWord = "cog", wordList = ["hot","dot","dog","lot","log","cog"]',
    exampleOutput: '5',
    constraints: ['1 <= beginWord.length <= 10', '1 <= wordList.length <= 5000'],
    hint: 'Expand from both beginWord and endWord simultaneously, always stepping from the smaller frontier.',
    buildsName: 'Bidirectional Spire',
    buildingId: 'word-ladder',
    targetTier: 'Landmark',
    fnNamePy: 'ladderLength',
    fnNameJs: 'ladderLength',
    totalJudgeCases: 51,
    starterPython: `from collections import deque

def ladderLength(beginWord: str, endWord: str, wordList: list[str]) -> int:
    words = set(wordList)
    if endWord not in words:
        return 0
    front, back = {beginWord}, {endWord}
    steps = 1
    while front and back:
        if len(front) > len(back):
            front, back = back, front
        nxt = set()
        for w in front:
            for i in range(len(w)):
                for c in 'abcdefghijklmnopqrstuvwxyz':
                    cand = w[:i] + c + w[i+1:]
                    if cand in back:
                        return steps + 1
                    if cand in words:
                        words.remove(cand)
                        nxt.add(cand)
        front = nxt
        steps += 1
    return 0`,
    optimalPython: `from collections import deque

def ladderLength(beginWord: str, endWord: str, wordList: list[str]) -> int:
    words = set(wordList)
    if endWord not in words:
        return 0
    front, back = {beginWord}, {endWord}
    steps = 1
    while front and back:
        if len(front) > len(back):
            front, back = back, front
        nxt = set()
        for w in front:
            for i in range(len(w)):
                for c in 'abcdefghijklmnopqrstuvwxyz':
                    cand = w[:i] + c + w[i+1:]
                    if cand in back:
                        return steps + 1
                    if cand in words:
                        words.remove(cand)
                        nxt.add(cand)
        front = nxt
        steps += 1
    return 0`,
    starterJs: `function ladderLength(beginWord, endWord, wordList) {
  const words = new Set(wordList);
  if (!words.has(endWord)) return 0;
  let front = new Set([beginWord]);
  let back = new Set([endWord]);
  let steps = 1;
  while (front.size && back.size) {
    if (front.size > back.size) [front, back] = [back, front];
    const nxt = new Set();
    for (const w of front) {
      for (let i = 0; i < w.length; i++) {
        for (let c = 97; c <= 122; c++) {
          const cand = w.slice(0, i) + String.fromCharCode(c) + w.slice(i + 1);
          if (back.has(cand)) return steps + 1;
          if (words.has(cand)) {
            words.delete(cand);
            nxt.add(cand);
          }
        }
      }
    }
    front = nxt;
    steps++;
  }
  return 0;
}`,
    optimalJs: `function ladderLength(beginWord, endWord, wordList) {
  const words = new Set(wordList);
  if (!words.has(endWord)) return 0;
  let front = new Set([beginWord]);
  let back = new Set([endWord]);
  let steps = 1;
  while (front.size && back.size) {
    if (front.size > back.size) [front, back] = [back, front];
    const nxt = new Set();
    for (const w of front) {
      for (let i = 0; i < w.length; i++) {
        for (let c = 97; c <= 122; c++) {
          const cand = w.slice(0, i) + String.fromCharCode(c) + w.slice(i + 1);
          if (back.has(cand)) return steps + 1;
          if (words.has(cand)) {
            words.delete(cand);
            nxt.add(cand);
          }
        }
      }
    }
    front = nxt;
    steps++;
  }
  return 0;
}`,
    testCases: [
      {
        label: 'Case 1 · Standard ladder',
        inputDisplay: '"hit", "cog", ["hot","dot","dog","lot","log","cog"]',
        args: ['hit', 'cog', ['hot', 'dot', 'dog', 'lot', 'log', 'cog']],
        expectedDisplay: '5',
      },
      {
        label: 'Case 2 · Missing target',
        inputDisplay: '"hit", "cog", ["hot","dot","dog","lot","log"]',
        args: ['hit', 'cog', ['hot', 'dot', 'dog', 'lot', 'log']],
        expectedDisplay: '0',
      },
    ],
  },
  {
    slug: 'two-sum',
    title: 'Two Sum',
    difficulty: 'Easy',
    districtId: 'arrays',
    districtName: 'Arrays & Hashing',
    topicTag: 'Hash Map',
    shortDesc: 'Return indices of the two numbers that add up to target.',
    statement:
      'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target. You may assume each input has exactly one solution.',
    exampleInput: 'nums = [2,7,11,15], target = 9',
    exampleOutput: '[0, 1]',
    constraints: ['2 <= nums.length <= 10^4', '-10^9 <= nums[i] <= 10^9'],
    hint: 'Store each visited value and its index in a dictionary so you can check (target - x) in O(1).',
    buildsName: 'Two Sum Spire',
    buildingId: 'two-sum',
    targetTier: 'Landmark',
    fnNamePy: 'twoSum',
    fnNameJs: 'twoSum',
    totalJudgeCases: 63,
    starterPython: `def twoSum(nums: list[int], target: int) -> list[int]:
    seen = {}
    for i, x in enumerate(nums):
        if target - x in seen:
            return [seen[target - x], i]
        seen[x] = i
    return []`,
    optimalPython: `def twoSum(nums: list[int], target: int) -> list[int]:
    seen = {}
    for i, x in enumerate(nums):
        if target - x in seen:
            return [seen[target - x], i]
        seen[x] = i
    return []`,
    starterJs: `function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);
  }
  return [];
}`,
    optimalJs: `function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);
  }
  return [];
}`,
    testCases: [
      {
        label: 'Case 1 · Basic pair',
        inputDisplay: '[2,7,11,15], 9',
        args: [[2, 7, 11, 15], 9],
        expectedDisplay: '[0, 1]',
      },
      {
        label: 'Case 2 · Duplicate values',
        inputDisplay: '[3,3], 6',
        args: [[3, 3], 6],
        expectedDisplay: '[0, 1]',
      },
      {
        label: 'Case 3 · Middle pair',
        inputDisplay: '[3,2,4], 6',
        args: [[3, 2, 4], 6],
        expectedDisplay: '[1, 2]',
      },
    ],
  },
  {
    slug: 'number-of-islands',
    title: 'Number of Islands',
    difficulty: 'Medium',
    districtId: 'graph',
    districtName: 'Graph District',
    topicTag: 'Grid DFS / BFS',
    shortDesc: 'Count connected land components in a 2D binary grid.',
    statement:
      'Given an m x n 2D binary grid which represents a map of "1"s (land) and "0"s (water), return the number of islands.',
    exampleInput: 'grid = [["1","1","0"],["1","1","0"],["0","0","1"]]',
    exampleOutput: '2',
    constraints: ['1 <= m, n <= 300', 'grid[i][j] is "0" or "1"'],
    hint: 'Iterate across every cell; whenever you see "1", increment the island count and flood-fill its neighbors.',
    buildsName: 'DFS House',
    buildingId: 'dfs-house',
    targetTier: 'Tower',
    fnNamePy: 'numIslands',
    fnNameJs: 'numIslands',
    totalJudgeCases: 49,
    starterPython: `from collections import deque

def numIslands(grid: list[list[str]]) -> int:
    rows, cols = len(grid), len(grid[0])
    islands = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == '1':
                islands += 1
                q = deque([(r, c)])
                grid[r][c] = '0'
                while q:
                    cr, cc = q.popleft()
                    for dr, dc in ((1,0),(-1,0),(0,1),(0,-1)):
                        nr, nc = cr + dr, cc + dc
                        if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == '1':
                            grid[nr][nc] = '0'
                            q.append((nr, nc))
    return islands`,
    optimalPython: `from collections import deque

def numIslands(grid: list[list[str]]) -> int:
    rows, cols = len(grid), len(grid[0])
    islands = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == '1':
                islands += 1
                q = deque([(r, c)])
                grid[r][c] = '0'
                while q:
                    cr, cc = q.popleft()
                    for dr, dc in ((1,0),(-1,0),(0,1),(0,-1)):
                        nr, nc = cr + dr, cc + dc
                        if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == '1':
                            grid[nr][nc] = '0'
                            q.append((nr, nc))
    return islands`,
    starterJs: `function numIslands(grid) {
  let count = 0;
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[0].length; c++) {
      if (grid[r][c] === '1') {
        count++;
        const q = [[r, c]];
        grid[r][c] = '0';
        while (q.length) {
          const [cr, cc] = q.shift();
          for (const [dr, dc] of [[1,0],[-1,0],[0,1],[0,-1]]) {
            const nr = cr + dr, nc = cc + dc;
            if (nr >= 0 && nc >= 0 && nr < grid.length && nc < grid[0].length && grid[nr][nc] === '1') {
              grid[nr][nc] = '0';
              q.push([nr, nc]);
            }
          }
        }
      }
    }
  }
  return count;
}`,
    optimalJs: `function numIslands(grid) {
  let count = 0;
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[0].length; c++) {
      if (grid[r][c] === '1') {
        count++;
        const q = [[r, c]];
        grid[r][c] = '0';
        while (q.length) {
          const [cr, cc] = q.shift();
          for (const [dr, dc] of [[1,0],[-1,0],[0,1],[0,-1]]) {
            const nr = cr + dr, nc = cc + dc;
            if (nr >= 0 && nc >= 0 && nr < grid.length && nc < grid[0].length && grid[nr][nc] === '1') {
              grid[nr][nc] = '0';
              q.push([nr, nc]);
            }
          }
        }
      }
    }
  }
  return count;
}`,
    testCases: [
      {
        label: 'Case 1 · Two islands',
        inputDisplay: '[["1","1","0"],["1","1","0"],["0","0","1"]]',
        args: [[['1', '1', '0'], ['1', '1', '0'], ['0', '0', '1']]],
        expectedDisplay: '2',
      },
      {
        label: 'Case 2 · Single island',
        inputDisplay: '[["1","1"],["1","1"]]',
        args: [[['1', '1'], ['1', '1']]],
        expectedDisplay: '1',
      },
    ],
  },
  {
    slug: 'partition-equal-subset-sum',
    title: 'Partition Equal Subset Sum',
    difficulty: 'Medium',
    districtId: 'dp',
    districtName: 'DP & Memoization',
    topicTag: '1D Dynamic Programming',
    shortDesc: 'Determine if an array can be partitioned into two subsets with equal sum.',
    statement:
      'Given an integer array nums, return true if you can partition the array into two subsets such that the sum of the elements in both subsets is equal.',
    exampleInput: 'nums = [1,5,11,5]',
    exampleOutput: 'true',
    constraints: ['1 <= nums.length <= 200', '1 <= nums[i] <= 100'],
    hint: 'Compute total / 2 and maintain a set of reachable subset sums.',
    buildsName: 'Knapsack Tower',
    buildingId: 'knapsack',
    targetTier: 'Skyscraper',
    fnNamePy: 'canPartition',
    fnNameJs: 'canPartition',
    totalJudgeCases: 141,
    starterPython: `def canPartition(nums: list[int]) -> bool:
    total = sum(nums)
    if total % 2:
        return False
    target = total // 2
    dp = {0}
    for x in nums:
        dp |= {s + x for s in dp if s + x <= target}
    return target in dp`,
    optimalPython: `def canPartition(nums: list[int]) -> bool:
    total = sum(nums)
    if total % 2:
        return False
    target = total // 2
    dp = {0}
    for x in nums:
        dp |= {s + x for s in dp if s + x <= target}
    return target in dp`,
    starterJs: `function canPartition(nums) {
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
    optimalJs: `function canPartition(nums) {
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
    testCases: [
      {
        label: 'Case 1 · Valid partition',
        inputDisplay: '[1,5,11,5]',
        args: [[1, 5, 11, 5]],
        expectedDisplay: 'true',
      },
      {
        label: 'Case 2 · Impossible partition',
        inputDisplay: '[1,2,3,5]',
        args: [[1, 2, 3, 5]],
        expectedDisplay: 'false',
      },
    ],
  },
  {
    slug: 'merge-intervals',
    title: 'Merge Intervals',
    difficulty: 'Medium',
    districtId: 'greedy',
    districtName: 'Greedy & Intervals',
    topicTag: 'Sorting + Sweep',
    shortDesc: 'Merge all overlapping intervals to clear the fog over Greedy District.',
    statement:
      'Given an array of intervals where intervals[i] = [start_i, end_i], merge all overlapping intervals and return an array of the non-overlapping intervals that cover all the intervals in the input.',
    exampleInput: 'intervals = [[1,3],[2,6],[8,10],[15,18]]',
    exampleOutput: '[[1,6],[8,10],[15,18]]',
    constraints: ['1 <= intervals.length <= 10^4', '0 <= start_i <= end_i <= 10^4'],
    hint: 'Sort intervals by start time, then compare each start with the last merged end.',
    buildsName: 'Interval Pavilion',
    buildingId: 'interval-pavilion',
    targetTier: 'Tower',
    fnNamePy: 'merge',
    fnNameJs: 'merge',
    totalJudgeCases: 170,
    starterPython: `def merge(intervals: list[list[int]]) -> list[list[int]]:
    intervals.sort(key=lambda x: x[0])
    merged = [intervals[0]]
    for s, e in intervals[1:]:
        if s <= merged[-1][1]:
            merged[-1][1] = max(merged[-1][1], e)
        else:
            merged.append([s, e])
    return merged`,
    optimalPython: `def merge(intervals: list[list[int]]) -> list[list[int]]:
    intervals.sort(key=lambda x: x[0])
    merged = [intervals[0]]
    for s, e in intervals[1:]:
        if s <= merged[-1][1]:
            merged[-1][1] = max(merged[-1][1], e)
        else:
            merged.append([s, e])
    return merged`,
    starterJs: `function merge(intervals) {
  intervals.sort((a, b) => a[0] - b[0]);
  const res = [intervals[0].slice()];
  for (let i = 1; i < intervals.length; i++) {
    const [s, e] = intervals[i];
    if (s <= res[res.length - 1][1]) {
      res[res.length - 1][1] = Math.max(res[res.length - 1][1], e);
    } else {
      res.push([s, e]);
    }
  }
  return res;
}`,
    optimalJs: `function merge(intervals) {
  intervals.sort((a, b) => a[0] - b[0]);
  const res = [intervals[0].slice()];
  for (let i = 1; i < intervals.length; i++) {
    const [s, e] = intervals[i];
    if (s <= res[res.length - 1][1]) {
      res[res.length - 1][1] = Math.max(res[res.length - 1][1], e);
    } else {
      res.push([s, e]);
    }
  }
  return res;
}`,
    testCases: [
      {
        label: 'Case 1 · Overlapping ranges',
        inputDisplay: '[[1,3],[2,6],[8,10],[15,18]]',
        args: [[[1, 3], [2, 6], [8, 10], [15, 18]]],
        expectedDisplay: '[[1,6],[8,10],[15,18]]',
      },
      {
        label: 'Case 2 · Touching endpoints',
        inputDisplay: '[[1,4],[4,5]]',
        args: [[[1, 4], [4, 5]]],
        expectedDisplay: '[[1,5]]',
      },
    ],
  },
  {
    slug: 'network-delay-time',
    title: 'Network Delay Time',
    difficulty: 'Medium',
    districtId: 'graph',
    districtName: 'Graph District',
    topicTag: 'Dijkstra Shortest Path',
    shortDesc: 'Compute minimum time for all network nodes to receive a signal.',
    statement:
      'You are given a network of n nodes, labeled from 1 to n, and directed weighted edges times[i] = (u, v, w). Return the minimum time it takes for all n nodes to receive the signal sent from node k.',
    exampleInput: 'times = [[2,1,1],[2,3,1],[3,4,1]], n = 4, k = 2',
    exampleOutput: '2',
    constraints: ['1 <= k <= n <= 100', '1 <= times.length <= 6000'],
    hint: 'Use a min-heap priority queue to always expand the closest unvisited node first.',
    buildsName: 'Dijkstra Skyscraper',
    buildingId: 'dijkstra',
    targetTier: 'Skyscraper',
    fnNamePy: 'networkDelayTime',
    fnNameJs: 'networkDelayTime',
    totalJudgeCases: 52,
    starterPython: `import heapq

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
    optimalPython: `import heapq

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
    starterJs: `function networkDelayTime(times, n, k) {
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
    optimalJs: `function networkDelayTime(times, n, k) {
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
    testCases: [
      {
        label: 'Case 1 · Reachable graph',
        inputDisplay: '[[2,1,1],[2,3,1],[3,4,1]], 4, 2',
        args: [[[2, 1, 1], [2, 3, 1], [3, 4, 1]], 4, 2],
        expectedDisplay: '2',
      },
      {
        label: 'Case 2 · Unreachable node',
        inputDisplay: '[[1,2,1]], 2, 2',
        args: [[[1, 2, 1]], 2, 2],
        expectedDisplay: '-1',
      },
    ],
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
    handle: 'vedant',
    initials: 'VP',
    displayName: 'Vedant Panhale',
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
