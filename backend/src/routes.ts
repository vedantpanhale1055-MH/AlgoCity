import type { FastifyInstance } from 'fastify';
import type { Db } from './db.js';

const PROBLEM_LIST = `
  select slug, title, difficulty, district_id as "districtId", topic_tag as "topicTag",
         short_desc as "shortDesc", builds_name as "buildsName", algorithm_id as "algorithmId",
         target_tier as "targetTier"
  from problems`;

// Optimal solutions are never returned to clients.
const PROBLEM_DETAIL = `
  select slug, title, difficulty, district_id as "districtId", topic_tag as "topicTag",
         short_desc as "shortDesc", statement, example_input as "exampleInput",
         example_output as "exampleOutput", constraints, hint, builds_name as "buildsName",
         algorithm_id as "algorithmId", target_tier as "targetTier",
         starter_python as "starterPython", starter_js as "starterJs",
         fn_name_js as "fnNameJs", fn_name_py as "fnNamePy",
         test_cases as "testCases", total_judge_cases as "totalJudgeCases"
  from problems where slug = $1`;

export function registerRoutes(app: FastifyInstance, db: Db | null) {
  const need = (reply: { code: (n: number) => { send: (b: unknown) => unknown } }) =>
    reply.code(503).send({ error: 'no_database_configured' });

  app.get('/districts', async (_req, reply) => {
    if (!db) return need(reply);
    const { rows } = await db.query(
      `select id, name, subtitle, total_plots as "totalPlots" from districts order by sort_order`,
    );
    return rows;
  });

  app.get<{ Querystring: { district?: string; difficulty?: string } }>('/problems', async (req, reply) => {
    if (!db) return need(reply);
    const where: string[] = [];
    const params: string[] = [];
    if (req.query.district) { params.push(req.query.district); where.push(`district_id = $${params.length}`); }
    if (req.query.difficulty) { params.push(req.query.difficulty); where.push(`difficulty = $${params.length}`); }
    const sql = `${PROBLEM_LIST}${where.length ? ' where ' + where.join(' and ') : ''} order by title`;
    return (await db.query(sql, params)).rows;
  });

  app.get<{ Params: { slug: string } }>('/problems/:slug', async (req, reply) => {
    if (!db) return need(reply);
    const { rows } = await db.query(PROBLEM_DETAIL, [req.params.slug]);
    if (!rows.length) return reply.code(404).send({ error: 'problem_not_found' });
    return rows[0];
  });

  app.get('/graph', async (_req, reply) => {
    if (!db) return need(reply);
    const algorithms = (await db.query(
      `select id, name, district_id as "districtId", problem_slug as "problemSlug" from algorithms order by name`,
    )).rows;
    const edges = (await db.query(
      `select id, from_algo as "from", to_algo as "to", title, description from concept_edges order by id`,
    )).rows;
    return { algorithms, edges };
  });

  app.get('/badges', async (_req, reply) => {
    if (!db) return need(reply);
    const { rows } = await db.query(
      `select id, title, description, icon, accent, locked_hint as "lockedHint" from badges order by id`,
    );
    return rows;
  });
}