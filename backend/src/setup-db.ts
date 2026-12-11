import 'dotenv/config';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Db } from './db.js';

const dbDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'db');

type Seed = {
  districts: { id: string; name: string; subtitle: string; totalPlots: number; sortOrder: number }[];
  algorithms: { id: string; name: string; districtId: string; problemSlug: string }[];
  problems: Record<string, any>[];
  conceptEdges: { id: string; fromAlgo: string; toAlgo: string; title: string; description: string }[];
  badges: { id: string; title: string; description: string; icon: string; accent: string; lockedHint: string | null }[];
};

/** Creates tables and upserts catalog data. Safe to run many times. */
export async function setup(db: Db) {
  const seed: Seed = JSON.parse(readFileSync(path.join(dbDir, 'seed-data.json'), 'utf8'));
  await db.query(readFileSync(path.join(dbDir, 'schema.sql'), 'utf8'));

  for (const d of seed.districts) {
    await db.query(
      `insert into districts (id,name,subtitle,total_plots,sort_order) values ($1,$2,$3,$4,$5)
       on conflict (id) do update set name=$2, subtitle=$3, total_plots=$4, sort_order=$5`,
      [d.id, d.name, d.subtitle, d.totalPlots, d.sortOrder],
    );
  }
  for (const a of seed.algorithms) {
    await db.query(
      `insert into algorithms (id,name,district_id,problem_slug) values ($1,$2,$3,$4)
       on conflict (id) do update set name=$2, district_id=$3, problem_slug=$4`,
      [a.id, a.name, a.districtId, a.problemSlug],
    );
  }
  for (const p of seed.problems) {
    await db.query(
      `insert into problems (slug,title,difficulty,district_id,topic_tag,short_desc,statement,example_input,
         example_output,constraints,hint,builds_name,algorithm_id,target_tier,starter_python,optimal_python,
         starter_js,optimal_js,fn_name_js,fn_name_py,test_cases,total_judge_cases)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22)
       on conflict (slug) do update set title=$2,difficulty=$3,district_id=$4,topic_tag=$5,short_desc=$6,
         statement=$7,example_input=$8,example_output=$9,constraints=$10,hint=$11,builds_name=$12,
         algorithm_id=$13,target_tier=$14,starter_python=$15,optimal_python=$16,starter_js=$17,
         optimal_js=$18,fn_name_js=$19,fn_name_py=$20,test_cases=$21,total_judge_cases=$22`,
      [p.slug, p.title, p.difficulty, p.districtId, p.topicTag, p.shortDesc, p.statement, p.exampleInput,
        p.exampleOutput, JSON.stringify(p.constraints), p.hint, p.buildsName, p.algorithmId, p.targetTier,
        p.starterPython, p.optimalPython, p.starterJs, p.optimalJs, p.fnNameJs, p.fnNamePy,
        JSON.stringify(p.testCases), p.totalJudgeCases],
    );
  }
  for (const e of seed.conceptEdges) {
    await db.query(
      `insert into concept_edges (id,from_algo,to_algo,title,description) values ($1,$2,$3,$4,$5)
       on conflict (id) do update set from_algo=$2, to_algo=$3, title=$4, description=$5`,
      [e.id, e.fromAlgo, e.toAlgo, e.title, e.description],
    );
  }
  for (const b of seed.badges) {
    await db.query(
      `insert into badges (id,title,description,icon,accent,locked_hint) values ($1,$2,$3,$4,$5,$6)
       on conflict (id) do update set title=$2, description=$3, icon=$4, accent=$5, locked_hint=$6`,
      [b.id, b.title, b.description, b.icon, b.accent, b.lockedHint],
    );
  }
  return {
    districts: seed.districts.length, algorithms: seed.algorithms.length, problems: seed.problems.length,
    conceptEdges: seed.conceptEdges.length, badges: seed.badges.length,
  };
}

// Run directly: npm run db:setup
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { pool } = await import('./db.js');
  if (!pool) {
    console.error('DATABASE_URL is not set in backend/.env');
    process.exit(1);
  }
  try {
    console.log('Database ready:', await setup(pool));
  } catch (err) {
    console.error('Setup failed:', (err as Error).message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}