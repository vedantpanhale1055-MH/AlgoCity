import type { Difficulty } from './algocity';

export const TIER_NAMES = ['Hut', 'House', 'Tower', 'Skyscraper', 'Landmark'] as const;

export interface CatalogSummary {
  slug: string;
  title: string;
  difficulty: Difficulty;
  category: string;
  topic: string;
  technique: string;
  buildsName: string;
  kind: 'function' | 'class';
  statement: string;
  expectedComplexity: string | null;
}

export interface CatalogExample {
  input: unknown;
  expected: unknown;
}

export interface CatalogProblem extends CatalogSummary {
  constraints: string[];
  className: string | null;
  fnName: string | null;
  params: string[];
  paramTypes: string[];
  timeLimitMs: number;
  starter: { python: string; javascript: string };
  examples: CatalogExample[];
}

export interface JudgeCase {
  index: number;
  hidden: boolean;
  status: 'passed' | 'failed' | 'error' | 'timeout' | 'skipped';
  ms?: number;
  input?: unknown;
  expected?: unknown;
  output?: unknown;
  error?: string;
}

export interface JudgeResponse {
  mode: 'run' | 'submit';
  verdict: 'Accepted' | 'Wrong Answer' | 'Runtime Error' | 'Time Limit Exceeded' | 'Compile Error';
  passed: number;
  total: number;
  runtimeMs: number;
  compileError?: string;
  cases: JudgeCase[];
  tier?: number;
  upgraded?: boolean;
  tierNote?: string;
}