// Real building tiers: run an accepted solution on a small and a large input and see how runtime grows.
//   1 Hut        cannot finish the large input
//   2 House      finishes, but grows faster than the problem's target
//   4 Skyscraper grows in line with the target
import { runCode, type JudgeProblem, type Language } from './runner.js';

const REPEATS = 3; // keep the fastest of 3 to cut timing noise

const list = <T>(n: number, f: (i: number) => T) => Array.from({ length: n }, (_, i) => f(i));
const perm = (n: number) => list(n, (i) => (i * 7919) % n);            // shuffled 0..n-1
const letters = (n: number) => list(n, (i) => String.fromCharCode(97 + ((i * 7) % 26))).join('');
const word = (i: number) => list(4, (p) => String.fromCharCode(97 + (Math.floor(i / 26 ** p) % 26))).join('');
const square = (n: number) => { const s = Math.round(Math.sqrt(n)); return list(s, (r) => list(s, (c) => r * s + c)); };

// Worst-case style input of size n, as the function's argument list.
const INPUTS: Record<string, (n: number) => unknown> = {
  'second-largest': (n) => [perm(n)],
  'rotate-right': (n) => [perm(n), n >> 1],
  'move-zeroes': (n) => [list(n, (i) => i % 2)],
  'range-sum-queries': (n) => [perm(n), list(n, () => [0, n - 1])],
  'product-except-self': (n) => [list(n, (i) => (i % 2 ? 1 : -1))],
  'missing-number': (n) => [perm(n + 1).filter((x) => x !== n >> 1)],
  'max-consecutive-ones': (n) => [list(n, () => 1)],
  'merge-sorted-arrays': (n) => [list(n >> 1, (i) => 2 * i), list(n >> 1, (i) => 2 * i + 1)],
  'spiral-order': (n) => [square(n)],
  'rotate-matrix': (n) => [square(n)],
  'reverse-words': (n) => ['ab '.repeat(n / 4)],
  'clean-palindrome': (n) => ['a'.repeat(n)],
  'common-prefix': (n) => [list(n / 20, () => 'a'.repeat(20))],
  'is-anagram': (n) => [letters(n), [...letters(n)].reverse().join('')],
  'compress-runs': (n) => ['aaab'.repeat(n / 4)],
  'longest-palindrome-substring': (n) => ['a'.repeat(n)],
  'is-subsequence': (n) => ['a'.repeat(n / 2) + 'b', 'a'.repeat(n)],
  'parse-integer': (n) => [' '.repeat(n) + '42'],
  'caesar-shift': (n) => [letters(n), 3],
  'repeated-pattern': (n) => ['a'.repeat(n - 1) + 'b'],
  'pair-sum-indices': (n) => [list(n, (i) => i), 2 * n - 3],
  'nearby-duplicate': (n) => [perm(n), n],
  'group-anagrams': (n) => [list(n / 4, word)],
  'subarray-sum-k': (n) => [list(n, (i) => (i % 3 ? 1 : -1)), n >> 2],
  'longest-consecutive': (n) => [perm(n)],
  'top-k-frequent': (n) => [[...perm(n), 0], 1],
  'first-unique-char': (n) => ['ab'.repeat(n / 2) + 'c'],
  'isomorphic-strings': (n) => [letters(n), letters(n)],
  'array-intersection': (n) => [perm(n >> 1), perm(n >> 1).map((x) => x + n)],
  'frequency-tracker': (n) => {
    const ops = ['FrequencyTracker', ...list(n / 2, () => 'add'), ...list(n / 2, () => 'hasFrequency')];
    return { ops, args: [[], ...list(n / 2, (i) => [i]), ...list(n / 2, () => [2])] };
  },
};

export interface TierResult { tier: 1 | 2 | 4; measured: boolean; note: string }

export async function measureTier(slug: string, language: Language, code: string, problem: JudgeProblem): Promise<TierResult> {
  const unmeasured: TierResult = { tier: 2, measured: false, note: 'Speed could not be measured. Submit again to upgrade.' };
  const make = INPUTS[slug];
  if (!make) return unmeasured;

  const quadratic = slug === 'longest-palindrome-substring'; // the one problem whose target is O(n^2)
  const [small, large] = quadratic ? [400, 1600] : [2000, 16000];
  const sizes = [...list(REPEATS, () => small), ...list(REPEATS, () => large)];
  const run = await runCode(language, code, { ...problem, quiet: true },
    sizes.map((n) => ({ input: make(n), expected: null, hidden: true })));

  const best = (from: number) => {
    const ms = run.cases.slice(from, from + REPEATS).filter((c) => c.status === 'passed' || c.status === 'failed').map((c) => c.ms ?? 0);
    return ms.length ? Math.min(...ms) : null;
  };
  const a = best(0), b = best(REPEATS);
  if (b === null) {
    return run.cases.some((c) => c.status === 'timeout' || c.status === 'error')
      ? { tier: 1, measured: true, note: 'Too slow or crashed on a large input.' }
      : unmeasured;
  }
  if (a === null) return unmeasured;

  const growth = Math.log(b / Math.max(a, 0.05)) / Math.log(large / small);
  const limit = (quadratic ? 2 : 1) + 0.5;
  // under 5 ms on the large input is too quick to call slow (timer noise)
  return b < 5 || growth <= limit
    ? { tier: 4, measured: true, note: 'Runtime grows in line with the target.' }
    : { tier: 2, measured: true, note: 'Correct, but runtime grows faster than the target.' };
}