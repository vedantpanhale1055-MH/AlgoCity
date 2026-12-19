import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import type { Db } from '../db.js';
import { getSessionUser, type SessionUser } from '../auth.js';

declare module 'fastify' {
  interface FastifyInstance { db: Db }
  interface FastifyRequest { sessionUser?: SessionUser }
}

// TODO: replace with real judge (Judge0/Piston). For now the tier is accepted
// from the client, so it is NOT trustworthy -- do not ship publicly with this.
async function judge(_code: string, _lang: string, _problemId: string, clientTier: number) {
  return { tier: Math.max(0, Math.min(3, Math.floor(clientTier) || 0)), runtimeMs: null as number | null };
}

async function loadCity(db: Db, where: string, val: string) {
  const { rows } = await db.query(
    `SELECT b.problem_id AS "problemId", b.technique, b.best_tier AS "bestTier", b.updated_at AS "updatedAt"
       FROM buildings b JOIN users u ON u.id = b.user_id
      WHERE ${where} ORDER BY b.updated_at`, [val]);
  return rows;
}

export default async function cityRoutes(app: FastifyInstance) {
  const requireAuth = async (req: FastifyRequest, reply: FastifyReply) => {
    const user = await getSessionUser(app.db, req);
    if (!user) return reply.code(401).send({ error: 'not_signed_in' });
    req.sessionUser = user;
  };

  app.post('/submit', { preHandler: requireAuth }, async (req, reply) => {
    const { problemId, technique, language, code, tier } = req.body as any;
    if (!problemId || !technique || !language || typeof code !== 'string')
      return reply.code(400).send({ error: 'missing_fields' });

    const res = await judge(code, language, problemId, Number(tier ?? 0));
    const uid = req.sessionUser!.id;

    await app.db.query(
      `INSERT INTO submissions (user_id, problem_id, language, code, tier, runtime_ms)
       VALUES ($1,$2,$3,$4,$5,$6)`, [uid, problemId, language, code, res.tier, res.runtimeMs]);

    let upgraded = false;
    if (res.tier > 0) {
      const r = await app.db.query(
        `INSERT INTO buildings (user_id, problem_id, technique, best_tier)
         VALUES ($1,$2,$3,$4)
         ON CONFLICT (user_id, problem_id) DO UPDATE
           SET best_tier = EXCLUDED.best_tier, updated_at = now()
           WHERE buildings.best_tier < EXCLUDED.best_tier
         RETURNING best_tier`, [uid, problemId, technique, res.tier]);
      upgraded = r.rows.length === 1;
    }
    return { tier: res.tier, upgraded };
  });

  app.get('/city/me', { preHandler: requireAuth }, async (req) => {
    const u = req.sessionUser!;
    return { handle: u.handle, buildings: await loadCity(app.db, 'b.user_id = $1', u.id) };
  });

  app.get('/city/:handle', async (req, reply) => {
    const handle = (req.params as { handle: string }).handle.toLowerCase();
    const u = await app.db.query('SELECT 1 FROM users WHERE handle = $1', [handle]);
    if (!u.rows.length) return reply.code(404).send({ error: 'not_found' });
    return { handle, buildings: await loadCity(app.db, 'u.handle = $1', handle) };
  });
}