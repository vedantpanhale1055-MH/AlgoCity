// Code runner + output comparison.
//
// With ONLINECOMPILER_API_KEY set, user code runs in OnlineCompiler.io's sandbox (remote.ts).
// Without it, code runs as a child process on THIS machine. That is NOT a sandbox: local development only.
import { spawn } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { runRemote, type RawRun } from './remote.js';
import { RunnerUnavailable, type Language } from './types.js';

export { RunnerUnavailable, type Language };

export type Compare = 'exact' | 'unordered' | 'unordered_nested';
export type Verdict =
  | 'Accepted' | 'Wrong Answer' | 'Runtime Error' | 'Time Limit Exceeded' | 'Compile Error';

export interface JudgeProblem {
  kind: 'function' | 'class';
  fnName: string | null;
  className: string | null;
  paramTypes: string[];
  timeLimitMs: number;
  compare: Compare;
  quiet?: boolean; // performance runs: don't send large outputs back
}
export interface TestCase { input: unknown; expected: unknown; hidden: boolean }
export interface CaseResult {
  index: number;
  status: 'passed' | 'failed' | 'error' | 'timeout' | 'skipped';
  output?: unknown;
  error?: string;
  ms?: number;
}
export interface RunResult { verdict: Verdict; compileError?: string; cases: CaseResult[]; totalMs: number }

const IDENT = /^[A-Za-z_][A-Za-z0-9_]*$/;
const MAX_STDOUT = 4 * 1024 * 1024;

// ---------------------------------------------------------------- harnesses
const PY_HARNESS = String.raw`
import sys, json, time
def _default(o):
    if isinstance(o, (set, frozenset)): return sorted(o)
    raise TypeError("result is not JSON serializable: " + type(o).__name__)
_out = sys.stdout
def emit(o):
    _out.write(json.dumps(o, default=_default) + "\n"); _out.flush()
sys.stdout = sys.stderr
try:
    import resource
    resource.setrlimit(resource.RLIMIT_AS, (768 * 1024 * 1024, 768 * 1024 * 1024))
except Exception:
    pass
sys.setrecursionlimit(10000)
job = json.loads(sys.stdin.read())
limit = job.get("limit")  # ms per test; only sent to the remote sandbox (needs SIGALRM)
class _TimeUp(BaseException): pass
if limit:
    import os, signal
    sys.stdout = open(os.devnull, "w")  # keep user prints out of the capped output streams
    def _alarm(*_): raise _TimeUp()
    signal.signal(signal.SIGALRM, _alarm)
ns = {"__name__": "__solution__"}
try:
    exec(compile(job["code"], "solution.py", "exec"), ns)
except BaseException as e:
    emit({"compile_error": type(e).__name__ + ": " + str(e)}); sys.exit(0)
target = ns.get(job["fn"] if job["kind"] == "function" else job["cls"])
if target is None:
    emit({"compile_error": "Could not find " + str(job["fn"] or job["cls"]) + " in your code"}); sys.exit(0)

class _Node:
    def __init__(self, val=0, left=None, right=None):
        self.val = val; self.left = left; self.right = right
def build_tree(arr):
    Node = ns.get("TreeNode") or _Node
    if not arr: return None
    root = Node(arr[0]); q = [root]; i = 1
    while q and i < len(arr):
        n = q.pop(0)
        if i < len(arr) and arr[i] is not None:
            n.left = Node(arr[i]); q.append(n.left)
        i += 1
        if i < len(arr) and arr[i] is not None:
            n.right = Node(arr[i]); q.append(n.right)
        i += 1
    return root
def conv(a, t): return build_tree(a) if t == "tree" else a

for i, inp in enumerate(job["tests"]):
    emit({"start": i})
    try:
        if limit: signal.setitimer(signal.ITIMER_REAL, limit / 1000)
        t0 = time.perf_counter()
        if job["kind"] == "function":
            res = target(*[conv(a, t) for a, t in zip(inp, job["types"])])
        else:
            obj = None; res = []
            for op, a in zip(inp["ops"], inp["args"]):
                if op == job["cls"]:
                    obj = target(*a); res.append(None)
                else:
                    res.append(getattr(obj, op)(*a))
        ms = (time.perf_counter() - t0) * 1000
        if limit: signal.setitimer(signal.ITIMER_REAL, 0)
        emit({"i": i, "ok": True, "out": None if job.get("quiet") else res, "ms": round(ms, 3)})
    except _TimeUp:
        emit({"tle": i}); break
    except BaseException as e:
        if limit: signal.setitimer(signal.ITIMER_REAL, 0)
        emit({"i": i, "ok": False, "err": type(e).__name__ + ": " + str(e)[:300]})
`;

const JS_HARNESS = String.raw`
const chunks = [];
process.stdin.on('data', (d) => chunks.push(d));
process.stdin.on('end', () => {
  const job = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  const emit = (o) => process.stdout.write(JSON.stringify(o) + '\n');
  console.log = console.info = console.debug = console.warn = () => {};
  let api;
  try {
    const names = [job.fn, job.cls, 'TreeNode'].filter(Boolean);
    const body = job.code + '\n;return {' + names.map((n) => n + ': typeof ' + n + " !== 'undefined' ? " + n + ' : null').join(',') + '};';
    api = new Function(body)();
  } catch (e) {
    emit({ compile_error: (e && e.name || 'Error') + ': ' + (e && e.message || e) }); return;
  }
  const target = job.kind === 'function' ? api[job.fn] : api[job.cls];
  if (!target) { emit({ compile_error: 'Could not find ' + (job.fn || job.cls) + ' in your code' }); return; }
  class Node { constructor(val = 0, left = null, right = null) { this.val = val; this.left = left; this.right = right; } }
  const buildTree = (arr) => {
    const N = api.TreeNode || Node;
    if (!arr.length) return null;
    const root = new N(arr[0]); const q = [root]; let i = 1;
    while (q.length && i < arr.length) {
      const n = q.shift();
      if (i < arr.length && arr[i] !== null) { n.left = new N(arr[i]); q.push(n.left); } i++;
      if (i < arr.length && arr[i] !== null) { n.right = new N(arr[i]); q.push(n.right); } i++;
    }
    return root;
  };
  const conv = (a, t) => (t === 'tree' ? buildTree(a) : a);
  // job.limit (ms per test) is only sent to the remote sandbox
  const vm = require('node:vm');
  const limited = (fn) => {
    if (!job.limit) return fn();
    globalThis.__case = fn;
    return vm.runInThisContext('__case()', { timeout: job.limit });
  };
  for (let i = 0; i < job.tests.length; i++) {
    const inp = job.tests[i];
    emit({ start: i });
    try {
      const t0 = process.hrtime.bigint();
      let res;
      limited(() => {
      if (job.kind === 'function') {
        res = target(...inp.map((a, k) => conv(a, job.types[k])));
      } else {
        let obj = null; res = [];
        inp.ops.forEach((op, k) => {
          if (op === job.cls) { obj = new target(...inp.args[k]); res.push(null); }
          else { const r = obj[op](...inp.args[k]); res.push(r === undefined ? null : r); }
        });
      }
      });
      const ms = Number(process.hrtime.bigint() - t0) / 1e6;
      emit({ i, ok: true, out: job.quiet || res === undefined ? null : res, ms: Math.round(ms * 1000) / 1000 });
    } catch (e) {
      if (e && e.code === 'ERR_SCRIPT_EXECUTION_TIMEOUT') { emit({ tle: i }); break; }
      emit({ i, ok: false, err: ((e && e.name) || 'Error') + ': ' + String((e && e.message) || e).slice(0, 300) });
    }
  }
});
`;

// ---------------------------------------------------------------- comparison
const canon = (v: unknown) => JSON.stringify(v === undefined ? null : v);
const sortedByJson = (arr: unknown[]) => [...arr].sort((a, b) => (canon(a) < canon(b) ? -1 : canon(a) > canon(b) ? 1 : 0));

export function outputsMatch(mode: Compare, got: unknown, expected: unknown): boolean {
  if (mode === 'exact') return canon(got) === canon(expected);
  if (!Array.isArray(got) || !Array.isArray(expected)) return false;
  if (mode === 'unordered') return canon(sortedByJson(got)) === canon(sortedByJson(expected));
  const norm = (a: unknown[]) => sortedByJson(a.map((g) => (Array.isArray(g) ? sortedByJson(g) : g)));
  return canon(norm(got)) === canon(norm(expected));
}

// ---------------------------------------------------------------- runner
export async function runCode(
  language: Language, code: string, problem: JudgeProblem, tests: TestCase[],
): Promise<RunResult> {
  if (problem.fnName && !IDENT.test(problem.fnName)) throw new Error('bad function name');
  if (problem.className && !IDENT.test(problem.className)) throw new Error('bad class name');

  const remote = !!process.env.ONLINECOMPILER_API_KEY;
  const job = JSON.stringify({
    code, kind: problem.kind, fn: problem.fnName, cls: problem.className,
    types: problem.paramTypes, quiet: problem.quiet, tests: tests.map((t) => t.input),
    ...(remote ? { limit: problem.timeLimitMs + 300 } : {}),
  });
  const raw = remote
    ? await runRemote(language, language === 'python' ? PY_HARNESS : JS_HARNESS, job)
    : await runLocal(language, job, problem.timeLimitMs);
  return grade(raw, problem, tests);
}

async function runLocal(language: Language, job: string, timeLimitMs: number): Promise<RawRun> {
  const dir = await mkdtemp(join(tmpdir(), 'algocity-'));
  try {
    const [cmd, args] = language === 'python'
      ? [process.platform === 'win32' ? 'python' : 'python3', ['-I', '-c', PY_HARNESS]]
      : [process.execPath, ['--max-old-space-size=256', '-e', JS_HARNESS]];

    const env: NodeJS.ProcessEnv = { PATH: process.env.PATH, HOME: dir, TMPDIR: dir };
    if (process.platform === 'win32') { env.SystemRoot = process.env.SystemRoot; env.TEMP = dir; env.TMP = dir; }

    return await new Promise<RawRun>((resolve, reject) => {
      const child = spawn(cmd, args, { cwd: dir, env, stdio: ['pipe', 'pipe', 'pipe'] });
      const lines: any[] = [];
      let buf = ''; let stderr = ''; let total = 0;
      let killed: 'timeout' | 'output' | null = null;
      let current = -1; let timer: NodeJS.Timeout | null = null;

      const arm = (ms: number) => {
        if (timer) clearTimeout(timer);
        timer = setTimeout(() => { killed = 'timeout'; child.kill('SIGKILL'); }, ms);
      };
      arm(8000); // startup + compile budget

      child.on('error', (e: NodeJS.ErrnoException) =>
        reject(e.code === 'ENOENT' ? new RunnerUnavailable(`${cmd} is not installed on this server`) : e));
      child.stdout.on('data', (d: Buffer) => {
        total += d.length;
        if (total > MAX_STDOUT) { killed = 'output'; child.kill('SIGKILL'); return; }
        buf += d.toString('utf8');
        let nl: number;
        while ((nl = buf.indexOf('\n')) >= 0) {
          const line = buf.slice(0, nl); buf = buf.slice(nl + 1);
          let msg: any; try { msg = JSON.parse(line); } catch { continue; }
          if ('start' in msg) { current = msg.start; arm(timeLimitMs + 300); }
          else { if ('i' in msg) arm(8000); lines.push(msg); }
        }
      });
      child.stderr.on('data', (d: Buffer) => { if (stderr.length < 4000) stderr += d.toString('utf8'); });
      child.on('close', () => { if (timer) clearTimeout(timer); resolve({ lines, stderr, killed, startedIdx: current }); });
      child.stdin.on('error', () => {});
      child.stdin.end(job);
    });
  } finally {
    rm(dir, { recursive: true, force: true }).catch(() => {});
  }
}

function grade(raw: RawRun, problem: JudgeProblem, tests: TestCase[]): RunResult {
  const compileMsg = raw.lines.find((l) => 'compile_error' in l);
  if (compileMsg) return { verdict: 'Compile Error', compileError: compileMsg.compile_error, cases: [], totalMs: 0 };
  if (raw.lines.length === 0 && !raw.killed && raw.stderr) {
    return { verdict: 'Compile Error', compileError: raw.stderr.trim().split('\n').slice(-3).join('\n'), cases: [], totalMs: 0 };
  }

  const results = new Map<number, any>();
  for (const l of raw.lines) if ('i' in l) results.set(l.i, l);

  const cases: CaseResult[] = []; let totalMs = 0; let stopped = false;
  for (let i = 0; i < tests.length; i++) {
    const r = results.get(i);
    if (stopped) { cases.push({ index: i, status: 'skipped' }); continue; }
    if (r) {
      totalMs += r.ms ?? 0;
      if (!r.ok) cases.push({ index: i, status: 'error', error: r.err, ms: r.ms });
      else cases.push({
        index: i, ms: r.ms, output: r.out,
        status: outputsMatch(problem.compare, r.out, tests[i].expected) ? 'passed' : 'failed',
      });
    } else if (raw.killed === 'timeout' && i === raw.startedIdx) {
      cases.push({ index: i, status: 'timeout' }); stopped = true;
    } else if (i === raw.startedIdx || raw.startedIdx < 0) {
      const tail = raw.stderr.trim().split('\n').slice(-1)[0];
      cases.push({ index: i, status: 'error', error: raw.killed === 'output' ? 'Output limit exceeded' : (tail || 'Process crashed (possibly out of memory)') });
      stopped = true;
    } else { cases.push({ index: i, status: 'skipped' }); stopped = true; }
  }

  const bad = cases.find((c) => c.status !== 'passed' && c.status !== 'skipped');
  const verdict: Verdict = !bad ? 'Accepted'
    : bad.status === 'failed' ? 'Wrong Answer'
    : bad.status === 'timeout' ? 'Time Limit Exceeded' : 'Runtime Error';
  return { verdict, cases, totalMs };
}