import { Sentry } from './instrument.js'; // keep first
import Fastify from 'fastify';
import cors from '@fastify/cors';
import cookie from '@fastify/cookie';
import { pool } from './db.js';
import { registerRoutes } from './routes.js';
import { registerAuth } from './auth.js';
import cityRoutes from './routes/city.js';
import catalogRoutes from './routes/catalog.js';
import judgeRoutes from './routes/judge.js';

const app = Fastify({ logger: true });

// report server errors (not 4xx) to Sentry; must be added before the routes
app.addHook('onError', async (_req, _reply, err) => {
  if ((err.statusCode ?? 500) >= 500) Sentry.captureException(err);
});

// temporary test route, only exists when SENTRY_TEST=true
if (process.env.SENTRY_TEST === 'true') {
  app.get('/debug-sentry', async () => { throw new Error('Sentry backend test'); });
}

await app.register(cors, {
  origin: (process.env.CORS_ORIGIN ?? 'http://localhost:3000').split(','),
  credentials: true,
  methods: ['GET', 'HEAD', 'POST', 'DELETE'],
});

await app.register(cookie);

app.get('/health', async () => ({ status: 'ok', service: 'algocity-backend' }));

app.get('/health/db', async (_req, reply) => {
  if (!pool) return reply.code(503).send({ status: 'no_database_configured' });
  try {
    await pool.query('select 1');
    return { status: 'ok' };
  } catch (err) {
    app.log.error(err);
    Sentry.captureException(err);
    return reply.code(503).send({ status: 'db_error' });
  }
});

registerRoutes(app, pool);
registerAuth(app, pool);

// city routes (saved progress)
if (pool) {
  app.decorate('db', pool);
  await app.register(cityRoutes);
  await app.register(catalogRoutes);
  await app.register(judgeRoutes);
}

const port = Number(process.env.PORT ?? 4000);
await app.listen({ port, host: '0.0.0.0' });