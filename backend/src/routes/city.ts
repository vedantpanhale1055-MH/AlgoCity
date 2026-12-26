import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import type { Db } from '../db.js';
import { getSessionUser, type SessionUser } from '../auth.js';

declare module 'fastify' {
  interface FastifyInstance { db: Db }
  interface FastifyRequest { sessionUser?: SessionUser }
}

async function loadCity(db: Db, where: string, val: string) {
  const { rows } = await db.query(
    `SELECT b.problem_id AS "problemId", b.technique, b.best_tier AS "bestTier", b.updated_at AS "updatedAt"
       FROM buildings b JOIN users u ON u.id = b.user_id
      WHERE ${where} ORDER BY b.updated_at`, [val]);
  return rows;
}

export default async function cityRoutes(app: FastifyInstance) {
  // Added on startup so a deploy can never run ahead of the database.
  await app.db.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS public_city boolean NOT NULL DEFAULT true');
  const requireAuth = async (req: FastifyRequest, reply: FastifyReply) => {
    const user = await getSessionUser(app.db, req);
    if (!user) return reply.code(401).send({ error: 'not_signed_in' });
    req.sessionUser = user;
  };

  app.get('/city/me', { preHandler: requireAuth }, async (req) => {
    const u = req.sessionUser!;
    return { handle: u.handle, buildings: await loadCity(app.db, 'b.user_id = $1', u.id) };
  });

  app.get('/me/privacy', { preHandler: requireAuth }, async (req) => {
    const { rows } = await app.db.query('SELECT public_city AS "publicCity" FROM users WHERE id = $1', [req.sessionUser!.id]);
    return rows[0];
  });

  app.post('/me/privacy', { preHandler: requireAuth }, async (req, reply) => {
    const { publicCity } = (req.body ?? {}) as { publicCity?: unknown };
    if (typeof publicCity !== 'boolean') return reply.code(400).send({ error: 'bad_request' });
    await app.db.query('UPDATE users SET public_city = $1 WHERE id = $2', [publicCity, req.sessionUser!.id]);
    return { publicCity };
  });

  // Public cities only. period=week counts buildings built or upgraded in the last 7 days.
  app.get('/leaderboard', async (req) => {
    const week = (req.query as { period?: string }).period === 'week';
    const { rows } = await app.db.query(
      `SELECT u.id, u.handle, count(*)::int AS buildings,
              rank() OVER (ORDER BY count(*) DESC, sum(b.best_tier) DESC)::int AS rank
         FROM buildings b JOIN users u ON u.id = b.user_id
        WHERE u.public_city ${week ? "AND b.updated_at > now() - interval '7 days'" : ''}
        GROUP BY u.id, u.handle
        ORDER BY rank, u.handle`);
    const uid = (await getSessionUser(app.db, req))?.id;
    const strip = ({ id: _id, ...r }: any) => r;
    const mine = rows.find((r: any) => r.id === uid);
    return { builders: rows.slice(0, 50).map(strip), me: mine ? strip(mine) : null };
  });

  app.get('/city/:handle', async (req, reply) => {
    const handle = (req.params as { handle: string }).handle.toLowerCase();
    const u = await app.db.query('SELECT id, public_city FROM users WHERE handle = $1', [handle]);
    // A private city answers exactly like a missing one, except to its owner.
    const visible = u.rows.length > 0 && (u.rows[0].public_city || (await getSessionUser(app.db, req))?.id === u.rows[0].id);
    if (!visible) return reply.code(404).send({ error: 'not_found' });
    return { handle, buildings: await loadCity(app.db, 'u.handle = $1', handle) };
  });
}