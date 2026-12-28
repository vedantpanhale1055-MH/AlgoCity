// Usage (from backend/):  npx tsx scripts/test-judge.ts
// Runs known-good solutions (db/solutions.json) against every problem's tests, plus failure-mode checks.
// Run this after changing the runner (e.g. when swapping in Docker/Judge0): everything must still pass.
import 'dotenv/config';
import { readFileSync } from 'node:fs';
import { runCode as run, type JudgeProblem, type Language } from '../src/judge/runner.js';

const problems = JSON.parse(readFileSync('db/problems.json', 'utf8')) as any[];
const solutions = JSON.parse(readFileSync('db/solutions.json', 'utf8')) as Record<Language, Record<string, string>>;
// The free sandbox plan allows 60 runs a minute, so pace the calls when a key is set.
const remote = !!process.env.ONLINECOMPILER_API_KEY;
console.log(remote ? 'Runner: OnlineCompiler sandbox\n' : 'Runner: local (no API key)\n');
const runCode = async (...args: Parameters<typeof run>) => {
  if (remote) await new Promise((r) => setTimeout(r, 1100));
  return run(...args);
};
const bySlug = Object.fromEntries(problems.map((p) => [p.slug, p]));

const toProblem = (p: any): JudgeProblem => ({
  kind: p.kind, fnName: p.fn_name, className: p.class_name, paramTypes: p.param_types,
  timeLimitMs: p.time_limit_ms, compare: p.compare,
});

let failures = 0;
const check = (name: string, ok: boolean, extra = '') => {
  if (!ok) failures++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${extra ? '  ' + extra : ''}`);
};

for (const lang of ['python', 'javascript'] as Language[]) {
  for (const [slug, code] of Object.entries(solutions[lang] ?? {})) {
    const p = bySlug[slug];
    const r = await runCode(lang, code, toProblem(p), p.tests);
    const detail = r.verdict === 'Accepted' ? `${r.totalMs.toFixed(1)}ms` : JSON.stringify(r.cases.find((c) => c.status !== 'passed') ?? r.compileError).slice(0, 300);
    check(`${lang.padEnd(10)} ${slug}`, r.verdict === 'Accepted', detail);
  }
}

// failure modes
const pair = bySlug['pair-sum-indices']; const pp = toProblem(pair);
const expectVerdict = async (name: string, lang: Language, code: string, verdict: string, prob = pp, tests = pair.tests) => {
  const r = await runCode(lang, code, prob, tests);
  check(name, r.verdict === verdict, `got ${r.verdict}`);
};
await expectVerdict('wrong answer (py)', 'python', 'def pairSum(nums, target):\n    return [0, 1]\n', 'Wrong Answer');
await expectVerdict('runtime error (py)', 'python', 'def pairSum(nums, target):\n    return nums[99]\n', 'Runtime Error');
await expectVerdict('compile error (py)', 'python', 'def pairSum(nums, target)\n    pass\n', 'Compile Error');
await expectVerdict('missing function (py)', 'python', 'def other():\n    pass\n', 'Compile Error');
await expectVerdict('infinite loop (py)', 'python', 'def pairSum(nums, target):\n    while True: pass\n', 'Time Limit Exceeded');
await expectVerdict('prints are ignored (py)', 'python', 'def pairSum(nums, target):\n    print("hi")\n    d={}\n    for j,v in enumerate(nums):\n        if target-v in d: return [d[target-v], j]\n        d[v]=j\n', 'Accepted');
await expectVerdict('wrong answer (js)', 'javascript', 'function pairSum(a, t) { return [0, 1]; }', 'Wrong Answer');
await expectVerdict('runtime error (js)', 'javascript', 'function pairSum(a, t) { return a[99].x; }', 'Runtime Error');
await expectVerdict('compile error (js)', 'javascript', 'function pairSum(a, t) { return ; ', 'Compile Error');
await expectVerdict('infinite loop (js)', 'javascript', 'function pairSum(a, t) { while (true) {} }', 'Time Limit Exceeded');
await expectVerdict('memory hog (py)', 'python', 'def pairSum(nums, target):\n    x = [0] * (10**10)\n', 'Runtime Error');
await expectVerdict('env is empty (py)', 'python', 'import os\ndef pairSum(nums, target):\n    return [len(os.environ.get("DATABASE_URL", "")), 0]\n', 'Wrong Answer');

// tree problem (built with a custom problem since batch 1 has none)
const depthProblem: JudgeProblem = { kind: 'function', fnName: 'maxDepth', className: null, paramTypes: ['tree'], timeLimitMs: 2000, compare: 'exact' };
const depthTests = [
  { input: [[3, 9, 20, null, null, 15, 7]], expected: 3, hidden: false },
  { input: [[]], expected: 0, hidden: false }, { input: [[1, null, 2]], expected: 2, hidden: true },
];
await expectVerdict('tree input (py)', 'python',
  'class TreeNode:\n    def __init__(self, val=0, left=None, right=None):\n        self.val=val; self.left=left; self.right=right\ndef maxDepth(root):\n    return 0 if not root else 1+max(maxDepth(root.left), maxDepth(root.right))\n',
  'Accepted', depthProblem, depthTests);
await expectVerdict('tree input (js)', 'javascript',
  'class TreeNode { constructor(v=0,l=null,r=null){this.val=v;this.left=l;this.right=r;} }\nfunction maxDepth(r){ return r ? 1+Math.max(maxDepth(r.left), maxDepth(r.right)) : 0; }',
  'Accepted', depthProblem, depthTests);

console.log(failures ? `\n${failures} FAILED` : '\nall passed');
process.exit(failures ? 1 : 0);