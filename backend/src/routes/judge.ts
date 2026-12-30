import type { FastifyInstance } from 'fastify';
import * as Sentry from '@sentry/node';
import { getSessionUser } from '../auth.js';
import { runCode, RunnerUnavailable, type JudgeProblem, type Language } from '../judge/runner.js';
import { measureTier, type TierResult } from '../judge/perf.js';

const LANGUAGES = new Set<string>(['python', 'javascript']);
const MAX_CODE_CHARS = 20_000;
const MAX_PARALLEL = 2;       // simultaneous judge processes on this server
const MIN_GAP_MS = 2_000;     // per-user cooldown between runs

// SAFETY: in production, code only runs when a sandbox key is set. Without one the runner
// executes on this machine, which is allowed only in development.
const judgeEnabled = !!process.env.ONLINECOMPILER_API_KEY
  || process.env.NODE_ENV !== 'production'
  || process.env.ALLOW_UNSAFE_JUDGE === 'true';

let running = 0;
const lastRun = new Map<string, number>();
const busyUsers = new Set<string>();

export default async function judgeRoutes(app: FastifyInstance) {
  const db = (app as any).db as { query: (sql: string, vals?: unknown[]) => Promise<{ rows: any[] }> };

  app.get('/judge/status', async () => ({ enabled: judgeEnabled, languages: [...LANGUAGES] }));

  // mode "run"    -> only the visible examples, nothing saved
  // mode "submit" -> every test case, saved to submissions + city
  app.post('/judge', async (req, reply) => {
    const user = await getSessionUser(db as any, req);
    if (!user) return reply.code(401).send({ error: 'not_signed_in' });
    if (!judgeEnabled) {
      return reply.code(503).send({ error: 'judge_unavailable', message: 'Code execution is not enabled on this server yet.' });
    }

    const { slug, language, code, mode } = (req.body ?? {}) as Record<string, unknown>;
    if (typeof slug !== 'string' || typeof code !== 'string' || typeof language !== 'string' || !LANGUAGES.has(language)
        || (mode !== 'run' && mode !== 'submit')) {
      return reply.code(400).send({ error: 'bad_request' });
    }
    if (code.length > MAX_CODE_CHARS) return reply.code(413).send({ error: 'code_too_long' });

    const now = Date.now();
    if (busyUsers.has(user.id) || now - (lastRun.get(user.id) ?? 0) < MIN_GAP_MS) {
      return reply.code(429).send({ error: 'slow_down', message: 'Wait a moment before running again.' });
    }
    if (running >= MAX_PARALLEL) return reply.code(429).send({ error: 'busy', message: 'Judge is busy, try again shortly.' });

    const p = (await db.query(
      `SELECT slug, builds_name, kind, class_name, fn_name, param_types, compare, time_limit_ms FROM problems WHERE slug = $1`, [slug])).rows[0];
    if (!p) return reply.code(404).send({ error: 'problem_not_found' });
    let tests = (await db.query(
      `SELECT input, expected, hidden FROM test_cases WHERE problem_slug = $1 ORDER BY position`, [slug])).rows;
    if (mode === 'run') tests = tests.filter((t) => !t.hidden);
    if (!tests.length) return reply.code(500).send({ error: 'no_tests' });

    const problem: JudgeProblem = {
      kind: p.kind, fnName: p.fn_name, className: p.class_name,
      paramTypes: p.param_types, timeLimitMs: p.time_limit_ms, compare: p.compare,
    };

    running++; busyUsers.add(user.id); lastRun.set(user.id, now);
    let result;
    let speed: TierResult | undefined;
    try {
      result = await runCode(language as Language, code, problem, tests);
      if (mode === 'submit' && result.verdict === 'Accepted') {
        // a failed measurement must not lose an accepted submission
        speed = await measureTier(slug, language as Language, code, problem).catch((err) => {
          Sentry.captureException(err);
          return { tier: 2, measured: false, note: 'Speed could not be measured. Submit again to upgrade.' } as const;
        });
      }
    } catch (err) {
      Sentry.captureException(err); // includes sandbox outages and rate limits
      if (err instanceof RunnerUnavailable) return reply.code(503).send({ error: 'judge_unavailable', message: err.message });
      app.log.error(err);
      return reply.code(500).send({ error: 'judge_failed' });
    } finally {
      running--; busyUsers.delete(user.id);
    }

    const passedCount = result.cases.filter((c) => c.status === 'passed').length;
    const cases = result.cases.map((c) => {
      const hidden = !!tests[c.index].hidden;
      const base = { index: c.index, hidden, status: c.status, ms: c.ms };
      if (hidden) return base; // never reveal hidden inputs, outputs or error text
      return { ...base, input: tests[c.index].input, expected: tests[c.index].expected, output: c.output, error: c.error };
    });

    const out: Record<string, unknown> = {
      mode, verdict: result.verdict, passed: passedCount, total: tests.length,
      runtimeMs: Math.round(result.totalMs * 10) / 10, compileError: result.compileError, cases,
    };

    if (mode === 'submit') {
      const accepted = result.verdict === 'Accepted';
      const tier = accepted ? speed!.tier : 0;
      await db.query(
        `INSERT INTO submissions (user_id, problem_id, language, code, tier, runtime_ms, verdict)
         VALUES ($1,$2,$3,$4,$5,$6,$7)`,
        [user.id, slug, language, code, tier, Math.round(result.totalMs), result.verdict]);
      let upgraded = false;
      if (accepted) {
        const r = await db.query(
          `INSERT INTO buildings (user_id, problem_id, technique, best_tier)
           VALUES ($1,$2,$3,$4)
           ON CONFLICT (user_id, problem_id) DO UPDATE
             SET best_tier = EXCLUDED.best_tier, updated_at = now()
             WHERE buildings.best_tier < EXCLUDED.best_tier
           RETURNING best_tier`, [user.id, slug, p.builds_name, tier]);
        upgraded = r.rows.length === 1;
      }
      out.tier = tier; out.upgraded = upgraded; out.tierNote = speed?.note;
    }
    return out;
  });
}