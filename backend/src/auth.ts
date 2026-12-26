import { randomBytes } from 'node:crypto';
import type { FastifyInstance, FastifyRequest } from 'fastify';
import type { Db } from './db.js';

const SESSION_COOKIE = 'algocity_session';
const STATE_COOKIE = 'algocity_oauth_state';
const SESSION_SECONDS = 60 * 60 * 24 * 30;

const prod = process.env.NODE_ENV === 'production';
// Cross-site cookies (Vercel frontend + separate backend host) need SameSite=None; Secure.
const cookieOpts = { path: '/', httpOnly: true, secure: prod, sameSite: (prod ? 'none' : 'lax') as 'none' | 'lax' };

export type SessionUser = { id: string; handle: string; displayName: string; avatarUrl: string | null };

/** Returns the signed-in user for a request, or null. Use this to protect future routes. */
export async function getSessionUser(db: Db | null, req: FastifyRequest): Promise<SessionUser | null> {
  const sid = req.cookies[SESSION_COOKIE];
  if (!db || !sid) return null;
  const { rows } = await db.query(
    `select u.id, u.handle, u.display_name as "displayName", u.avatar_url as "avatarUrl"
     from sessions s join users u on u.id = s.user_id
     where s.id = $1 and s.expires_at > now()`,
    [sid],
  );
  return rows[0] ?? null;
}

export function registerAuth(app: FastifyInstance, db: Db | null) {
  const clientId = process.env.GITHUB_CLIENT_ID;
  const clientSecret = process.env.GITHUB_CLIENT_SECRET;
  const callbackUrl = process.env.GITHUB_CALLBACK_URL ?? 'http://localhost:4000/auth/github/callback';
  const frontendUrl = process.env.FRONTEND_URL ?? 'http://localhost:3000';

  app.get('/auth/github', async (_req, reply) => {
    if (!clientId || !clientSecret || !db) return reply.code(503).send({ error: 'github_oauth_not_configured' });
    const state = randomBytes(16).toString('hex');
    reply.setCookie(STATE_COOKIE, state, { ...cookieOpts, maxAge: 600 });
    const url = new URL('https://github.com/login/oauth/authorize');
    url.search = new URLSearchParams({
      client_id: clientId, redirect_uri: callbackUrl, scope: 'read:user', state,
    }).toString();
    return reply.redirect(url.toString());
  });

  app.get<{ Querystring: { code?: string; state?: string } }>('/auth/github/callback', async (req, reply) => {
    if (!clientId || !clientSecret || !db) return reply.code(503).send({ error: 'github_oauth_not_configured' });
    const { code, state } = req.query;
    const saved = req.cookies[STATE_COOKIE];
    reply.clearCookie(STATE_COOKIE, { path: '/' });
    if (!code || !state || !saved || state !== saved) return reply.code(400).send({ error: 'invalid_oauth_state' });

    const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ client_id: clientId, client_secret: clientSecret, code, redirect_uri: callbackUrl }),
    });
    const token = (await tokenRes.json()) as { access_token?: string };
    if (!token.access_token) return reply.code(502).send({ error: 'github_token_exchange_failed' });

    const userRes = await fetch('https://api.github.com/user', {
      headers: {
        Authorization: `Bearer ${token.access_token}`,
        Accept: 'application/vnd.github+json',
        'User-Agent': 'algocity-backend',
      },
    });
    if (!userRes.ok) return reply.code(502).send({ error: 'github_profile_failed' });
    const gh = (await userRes.json()) as { id: number; login: string; name: string | null; avatar_url: string };

    const { rows } = await db.query(
      `insert into users (github_id, handle, display_name, avatar_url) values ($1,$2,$3,$4)
       on conflict (github_id) do update set handle=$2, display_name=$3, avatar_url=$4
       returning id`,
      [gh.id, gh.login.toLowerCase(), gh.name || gh.login, gh.avatar_url],
    );

    await db.query(`delete from sessions where expires_at < now()`);
    const sid = randomBytes(32).toString('hex');
    await db.query(
      `insert into sessions (id, user_id, expires_at) values ($1, $2, now() + interval '30 days')`,
      [sid, rows[0].id],
    );
    reply.setCookie(SESSION_COOKIE, sid, { ...cookieOpts, maxAge: SESSION_SECONDS });
    return reply.redirect(`${frontendUrl.replace(/\/$/, '')}/problems`);
  });

  app.get('/me', async (req, reply) => {
    if (!db) return reply.code(503).send({ error: 'no_database_configured' });
    const user = await getSessionUser(db, req);
    if (!user) return reply.code(401).send({ error: 'not_signed_in' });
    return user;
  });

  // Permanent. Sessions, submissions and buildings go with the user (ON DELETE CASCADE).
  app.delete('/me', async (req, reply) => {
    if (!db) return reply.code(503).send({ error: 'no_database_configured' });
    const user = await getSessionUser(db, req);
    if (!user) return reply.code(401).send({ error: 'not_signed_in' });
    await db.query('delete from users where id = $1', [user.id]);
    reply.clearCookie(SESSION_COOKIE, { ...cookieOpts, maxAge: undefined });
    return { ok: true };
  });

  app.post('/auth/logout', async (req, reply) => {
    const sid = req.cookies[SESSION_COOKIE];
    if (db && sid) await db.query('delete from sessions where id = $1', [sid]);
    reply.clearCookie(SESSION_COOKIE, { ...cookieOpts, maxAge: undefined });
    return { ok: true };
  });
}