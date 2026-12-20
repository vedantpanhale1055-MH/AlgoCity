// Usage (from backend/):  npx tsx scripts/import-problems.ts db/problems.json
// Safe to re-run: upserts problems and replaces their test cases.
import 'dotenv/config';
import { readFileSync } from 'node:fs';
import { pool } from '../src/db.js';

const file = process.argv[2] ?? 'db/problems.json';
if (!pool) { console.error('No database configured (DATABASE_URL)'); process.exit(1); }

const problems = JSON.parse(readFileSync(file, 'utf8')) as any[];
const j = (v: unknown) => JSON.stringify(v ?? null);

for (const p of problems) {
  await pool.query(
    `INSERT INTO problems (slug,title,difficulty,category,topic,technique,builds_name,statement,constraints,
                           kind,class_name,fn_name,params,param_types,compare,expected_complexity,
                           time_limit_ms,starter,sort_order)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)
     ON CONFLICT (slug) DO UPDATE SET
       title=$2,difficulty=$3,category=$4,topic=$5,technique=$6,builds_name=$7,statement=$8,constraints=$9,
       kind=$10,class_name=$11,fn_name=$12,params=$13,param_types=$14,compare=$15,expected_complexity=$16,
       time_limit_ms=$17,starter=$18,sort_order=$19`,
    [p.slug, p.title, p.difficulty, p.category, p.topic, p.technique, p.builds_name, p.statement,
     j(p.constraints ?? []), p.kind ?? 'function', p.class_name ?? null, p.fn_name ?? null,
     j(p.params ?? []), j(p.param_types ?? []), p.compare ?? 'exact', p.expected_complexity ?? null,
     p.time_limit_ms ?? 2000, j(p.starter), p.sort_order ?? 0],
  );
  await pool.query('DELETE FROM test_cases WHERE problem_slug = $1', [p.slug]);
  let i = 0;
  for (const t of p.tests) {
    await pool.query(
      `INSERT INTO test_cases (problem_slug, position, input, expected, hidden) VALUES ($1,$2,$3,$4,$5)`,
      [p.slug, i++, j(t.input), j(t.expected), t.hidden !== false],
    );
  }
  console.log(`imported ${p.slug} (${p.tests.length} tests)`);
}
await pool.end();