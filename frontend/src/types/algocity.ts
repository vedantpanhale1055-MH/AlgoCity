export type DistrictId = 'arrays' | 'graph' | 'dp' | 'trees' | 'greedy' | `topic:${string}`;

export type BuildingTier = 'Hut' | 'House' | 'Tower' | 'Skyscraper' | 'Landmark';

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export type Language = 'Python 3' | 'JavaScript';

export interface District {
  id: DistrictId;
  name: string;
  solvedCount: number;
  totalPlots: number;
  subtitle: string;
  isFogged?: boolean;
  progressColor: 'gold' | 'primary' | 'green';
  platformPoints: string;
  labelX: number;
  labelY: number;
}

export interface Building {
  id: string;
  slug: string;
  name: string;
  tier: BuildingTier;
  districtId: DistrictId;
  problemTitle: string;
  runtime: string;
  memory: string;
  complexity: string;
  date: string;
  story: string;
  codeAfter: string;
  codeBefore: string;
  codeJs: string;
  isPublic: boolean;
  builtOn: string[];
  ledTo: string[];
  isNewlyBuilt?: boolean;
  // Isometric SVG anchor center
  cx: number;
  cy: number;
  height: number;
  colorScheme: 'primary' | 'green' | 'house';
}

export interface GhostPlot {
  id: string;
  slug: string;
  title: string;
  buildsName: string;
  districtId: DistrictId;
  desc: string;
  cx: number;
  cy: number;
  connectsFrom?: { x: number; y: number };
}

export interface ConnectionLine {
  id: string;
  fromId: string;
  toId: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  kind: 'concept' | 'upgrade' | 'optimal';
  badge: string;
  title: string;
  desc: string;
  label?: string;
  labelX?: number;
  labelY?: number;
}

export interface TestCase {
  label: string;
  inputDisplay: string;
  args: unknown[];
  expectedDisplay: string;
}

export interface Problem {
  slug: string;
  title: string;
  difficulty: Difficulty;
  districtId: DistrictId;
  districtName: string;
  topicTag: string;
  shortDesc: string;
  statement: string;
  exampleInput: string;
  exampleOutput: string;
  constraints: string[];
  hint: string;
  buildsName: string;
  buildingId: string;
  targetTier: BuildingTier;
  starterPython: string;
  optimalPython: string;
  starterJs: string;
  optimalJs: string;
  fnNameJs: string;
  fnNamePy: string;
  testCases: TestCase[];
  totalJudgeCases: number;
}

export interface BadgeItem {
  id: string;
  title: string;
  description: string;
  icon: string;
  earnedDate?: string;
  accent: 'primary' | 'green' | 'gold';
  lockedHint?: string;
}

export interface PublicBuilder {
  handle: string;
  initials: string;
  displayName: string;
  bio: string;
  buildingsCount: number;
  landmarksCount: number;
  upgradesCount: number;
  streakDays: number;
  rank: number;
  rankDelta?: string;
  cheers: number;
  earnedBadges: { title: string; icon: string; color: 'gold' | 'green' | 'primary' }[];
  highlights: {
    buildingName: string;
    transition: string;
    summary: string;
  }[];
  weeklyPoints?: number;
  featuredReason?: string;
}

export interface JudgeResult {
  passed: boolean;
  passedCount: number;
  totalCount: number;
  runtimeMs: number;
  beatsPercent: number;
  memoryMb: string;
  complexity: string;
  tierAchieved: BuildingTier;
  isOptimal: boolean;
  caseResults: {
    label: string;
    passed: boolean;
    actual: string;
    expected: string;
  }[];
  errorMessage?: string;
}