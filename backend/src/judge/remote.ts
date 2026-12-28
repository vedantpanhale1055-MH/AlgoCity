// Runs a harness inside OnlineCompiler.io's sandbox (fresh container per run, no network).
// Docs: https://onlinecompiler.io/docs/run-code
import { RunnerUnavailable, type Language } from './types.js';

const URL = 'https://api.onlinecompiler.io/api/run-code-sync/';
const COMPILERS: Record<Language, string> = { python: 'python-3.14', javascript: 'nodejs-24' };
const RUN_LIMIT_S = 20; // whole run (all tests); each test also has its own limit inside the harness

export interface RawRun {
  lines: any[];
  stderr: string;
  killed: 'timeout' | 'output' | null;
  startedIdx: number;
}

export async function runRemote(language: Language, harness: string, job: string): Promise<RawRun> {
  let res: Response;
  let body: any;
  try {
    res = await fetch(URL, {
      method: 'POST',
      headers: { Authorization: process.env.ONLINECOMPILER_API_KEY!, 'Content-Type': 'application/json' },
      body: JSON.stringify({ compiler: COMPILERS[language], code: harness, input: job, time_limit: RUN_LIMIT_S }),
      signal: AbortSignal.timeout(45_000),
    });
    body = await res.json();
  } catch {
    throw new RunnerUnavailable('Could not reach the code sandbox. Try again shortly.');
  }
  if (res.status === 429) throw new RunnerUnavailable('The code sandbox is busy. Try again in a minute.');
  if (!res.ok || typeof body?.output !== 'string') {
    console.error('sandbox error', res.status, body);
    throw new RunnerUnavailable('The code sandbox rejected the request.');
  }

  const lines: any[] = [];
  let startedIdx = -1;
  let killed: RawRun['killed'] = null;
  for (const line of body.output.split('\n')) {
    let msg: any;
    try { msg = JSON.parse(line); } catch { continue; }
    if (!msg || typeof msg !== 'object') continue;
    if ('start' in msg) startedIdx = msg.start;
    else if ('tle' in msg) { killed = 'timeout'; startedIdx = msg.tle; }
    else lines.push(msg);
  }

  let stderr = String(body.error ?? '').slice(-4000);
  if (body.exit_code === 124) killed = 'timeout';
  else if (body.exit_code === 153 || body.truncated) killed ??= 'output';
  else if (body.exit_code === 137) stderr = 'Out of memory';

  return { lines, stderr, killed, startedIdx };
}