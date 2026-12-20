import type { FastifyInstance } from 'fastify';
import type { Db } from '../db.js';

// Problem bank API. Named /catalog so it does not clash with the existing /problems route.
// Hidden test cases are never sent to the client.
export default async function catalogRoutes(app: FastifyInstance) {
  const db = (app as any).db as Db;

  // List (optionally ?category=...&topic=...&difficulty=...)
  app.get('/catalog', async (req) => {
    const q = req.query as { category?: string; topic?: string; difficulty?: string };
    const where: string[] = []; const vals: string[] = [];
    for (const k of ['category', 'topic', 'difficulty'] as const) {
      if (q[k]) { vals.push(q[k]!); where.push(`${k} = $${vals.length}`); }
    }
    const { rows } = await db.query(
      `SELECT slug, title, difficulty, category, topic, technique, builds_name AS "buildsName",
              kind, statement, expected_complexity AS "expectedComplexity"
         FROM problems ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
        ORDER BY category, topic, sort_order`, vals);
    return { problems: rows };
  });

  // Topics (city districts) with problem counts
  app.get('/catalog/topics', async () => {
    const { rows } = await db.query(
      `SELECT category, topic, COUNT(*)::int AS count, MIN(sort_order) AS "order"
         FROM problems GROUP BY category, topic ORDER BY MIN(sort_order)`);
    return { topics: rows };
  });

  // One problem + visible examples
  app.get('/catalog/:slug', async (req, reply) => {
    const { slug } = req.params as { slug: string };
    const p = await db.query(
      `SELECT slug, title, difficulty, category, topic, technique, builds_name AS "buildsName", statement,
              constraints, kind, class_name AS "className", fn_name AS "fnName", params,
              param_types AS "paramTypes", expected_complexity AS "expectedComplexity",
              time_limit_ms AS "timeLimitMs", starter
         FROM problems WHERE slug = $1`, [slug]);
    if (!p.rows.length) return reply.code(404).send({ error: 'not_found' });
    const ex = await db.query(
      `SELECT input, expected FROM test_cases WHERE problem_slug = $1 AND hidden = false ORDER BY position`, [slug]);
    return { ...p.rows[0], examples: ex.rows };
  });
}
// register in index.ts, inside the `if (pool)` block:  await app.register(catalogRoutes);