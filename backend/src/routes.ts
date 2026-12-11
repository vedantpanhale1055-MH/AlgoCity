import type { FastifyInstance } from 'fastify';
import type { Db } from './db.js';

const PROBLEM_LIST = `
  select p.slug, p.title, p.difficulty, p.district_id as "districtId", d.name as "districtName",
         p.topic_tag as "topicTag", p.short_desc as "shortDesc", p.builds_name as "buildsName",
         p.algorithm_id as "algorithmId", p.target_tier as "targetTier"
  from problems p join districts d on d.id = p.district_id`;

// Optimal solutions are never returned to clients.
const PROBLEM_DETAIL = `
  select p.slug, p.title, p.difficulty, p.district_id as "districtId", d.name as "districtName",
         p.topic_tag as "topicTag", p.short_desc as "shortDesc", p.statement,
         p.example_input as "exampleInput", p.example_output as "exampleOutput", p.constraints, p.hint,
         p.builds_name as "buildsName", p.algorithm_id as "algorithmId", p.target_tier as "targetTier",
         p.starter_python as "starterPython", p.starter_js as "starterJs",
         p.fn_name_js as "fnNameJs", p.fn_name_py as "fnNamePy",
         p.test_cases as "testCases", p.total_judge_cases as "totalJudgeCases"
  from problems p join districts d on d.id = p.district_id where p.slug = $1`;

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
    if (req.query.district) { params.push(req.query.district); where.push(`p.district_id = $${params.length}`); }
    if (req.query.difficulty) { params.push(req.query.difficulty); where.push(`p.difficulty = $${params.length}`); }
    const sql = `${PROBLEM_LIST}${where.length ? ' where ' + where.join(' and ') : ''} order by p.title`;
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