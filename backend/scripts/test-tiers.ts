// Usage (from backend/):  npx tsx scripts/test-tiers.ts
// Every reference solution should be a Skyscraper; the deliberately slow ones should not.
import 'dotenv/config';
import { readFileSync } from 'node:fs';
import { measureTier } from '../src/judge/perf.js';
import type { Language } from '../src/judge/runner.js';

const problems = JSON.parse(readFileSync('db/problems.json', 'utf8')) as any[];
const solutions = JSON.parse(readFileSync('db/solutions.json', 'utf8')) as Record<Language, Record<string, string>>;
let failures = 0;

async function check(lang: Language, slug: string, code: string, want: number[]) {
  const p = problems.find((x) => x.slug === slug);
  if (process.env.ONLINECOMPILER_API_KEY) await new Promise((r) => setTimeout(r, 1100));
  const r = await measureTier(slug, lang, code, {
    kind: p.kind, fnName: p.fn_name, className: p.class_name, paramTypes: p.param_types,
    timeLimitMs: p.time_limit_ms, compare: p.compare,
  });
  const ok = r.measured && want.includes(r.tier);
  if (!ok) failures++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${lang.padEnd(10)} ${slug}  tier ${r.tier}  ${r.note}`);
}

for (const lang of ['python', 'javascript'] as Language[]) {
  for (const [slug, code] of Object.entries(solutions[lang] ?? {})) await check(lang, slug, code, [4]);
}
await check('python', 'pair-sum-indices', 'def pairSum(a, t):\n    for i in range(len(a)):\n        for j in range(i+1, len(a)):\n            if a[i]+a[j]==t: return [i, j]\n', [1, 2]);
await check('javascript', 'pair-sum-indices', 'function pairSum(a, t) { for (let i=0;i<a.length;i++) for (let j=i+1;j<a.length;j++) if (a[i]+a[j]===t) return [i,j]; }', [1, 2]);
await check('python', 'missing-number', 'def missingNumber(a):\n    for x in range(len(a)+1):\n        if x not in a: return x\n', [1, 2]);

console.log(failures ? `\n${failures} FAILED` : '\nall passed');
process.exit(failures ? 1 : 0);