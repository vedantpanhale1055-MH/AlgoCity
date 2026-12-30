import React, { useEffect, useRef, useState } from 'react';
import { ApiError, apiGet, apiPostJson } from '../api';
import { useAlgoCity } from '../context/AlgoCityContext';
import { useAuth } from '../context/AuthContext';
import { Language } from '../types/algocity';
import { CatalogProblem, JudgeCase, JudgeResponse, TIER_NAMES } from '../types/catalogTypes';

type ApiLang = 'python' | 'javascript';
const toApiLang = (l: Language): ApiLang => (l === 'Python 3' ? 'python' : 'javascript');

const fmt = (v: unknown) => (v === undefined ? 'null' : JSON.stringify(v));

// "nums = [1,2], target = 3"   or, for class problems, one line per call.
const inputText = (p: CatalogProblem, input: unknown): string => {
  if (p.kind === 'class') {
    const { ops, args } = input as { ops: string[]; args: unknown[][] };
    return ops.map((op, i) => `${op}(${args[i].map(fmt).join(', ')})`).join('\n');
  }
  const list = input as unknown[];
  return p.params.map((name, i) => `${name} = ${fmt(list[i])}`).join(', ');
};

const verdictMessage = (res: JudgeResponse) => {
  switch (res.verdict) {
    case 'Accepted':
      return res.mode === 'submit' ? 'Accepted' : 'Sample cases passed';
    default:
      return res.verdict;
  }
};

export const CatalogWorkspacePage: React.FC<{ slug: string }> = ({ slug }) => {
  const { navigate, settings, getCodeDraft, saveCodeDraft } = useAlgoCity();
  const { user, available, loading: authLoading, signIn } = useAuth();

  const [problem, setProblem] = useState<CatalogProblem | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>(settings.preferredLanguage);
  const [code, setCode] = useState('');
  const [result, setResult] = useState<JudgeResponse | null>(null);
  const [busy, setBusy] = useState<'run' | 'submit' | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setProblem(null);
    setLoadError(null);
    setResult(null);
    apiGet<CatalogProblem>(`/catalog/${slug}`)
      .then((p) => !cancelled && setProblem(p))
      .catch(() => !cancelled && setLoadError('Could not load this problem.'));
    return () => {
      cancelled = true;
    };
  }, [slug]);

  // Keep the latest getCodeDraft in a ref so typing (which changes it) does not reset the result panel.
  const getDraftRef = useRef(getCodeDraft);
  getDraftRef.current = getCodeDraft;

  useEffect(() => {
    if (!problem) return;
    const draft = getDraftRef.current(slug, language);
    setCode(draft !== '' ? draft : problem.starter[toApiLang(language)]);
    setResult(null);
    setMessage(null);
  }, [problem, language, slug]);

  const handleCodeChange = (next: string) => {
    setCode(next);
    saveCodeDraft(slug, language, next);
  };

  const handleReset = () => {
    if (!problem) return;
    handleCodeChange(problem.starter[toApiLang(language)]);
    setResult(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== 'Tab') return;
    e.preventDefault();
    const t = e.currentTarget;
    const spaces = language === 'Python 3' ? '    ' : '  ';
    const next = code.substring(0, t.selectionStart) + spaces + code.substring(t.selectionEnd);
    const pos = t.selectionStart + spaces.length;
    handleCodeChange(next);
    requestAnimationFrame(() => {
      t.selectionStart = t.selectionEnd = pos;
    });
  };

  const runJudge = async (mode: 'run' | 'submit') => {
    if (!user) {
      setMessage('Sign in with GitHub to run and submit code.');
      return;
    }
    setBusy(mode);
    setMessage(null);
    try {
      const res = await apiPostJson<JudgeResponse>('/judge', { slug, language: toApiLang(language), code, mode });
      setResult(res);
    } catch (e) {
      if (e instanceof ApiError) {
        const body = (e.body ?? {}) as { message?: string };
        if (e.status === 401) setMessage('Your session expired. Sign in again.');
        else if (e.status === 429) setMessage(body.message ?? 'Please wait a moment before running again.');
        else if (e.status === 503) setMessage(body.message ?? 'Code execution is not available on this server yet.');
        else if (e.status === 413) setMessage('Your code is too long.');
        else setMessage('Something went wrong while judging. Try again.');
      } else {
        setMessage('Could not reach the judge server.');
      }
    } finally {
      setBusy(null);
    }
  };

  const accepted = result?.verdict === 'Accepted';
  const firstBad: JudgeCase | undefined = result?.cases.find((c) => c.status !== 'passed' && c.status !== 'skipped');
  const visibleCases = result?.cases.filter((c) => !c.hidden && c.status !== 'skipped') ?? [];

  const header = (
    <header className="sticky top-0 z-30 bg-light-surface dark:bg-dark-surface border-b border-light-outline-variant dark:border-dark-outline-variant">
      <div className="max-w-[1600px] mx-auto px-4 h-12 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => navigate('/problems')}
            className="inline-flex items-center gap-1 px-2 py-1 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container text-[14px] font-medium whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_back
            </span>
            <span>Problems</span>
          </button>
          <span className="text-light-outline dark:text-dark-outline" aria-hidden="true">
            /
          </span>
          <h1 className="text-[16px] font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
            {problem?.title ?? 'Loading…'}
          </h1>
          {problem && (
            <span className="hidden md:inline-flex items-center gap-1 text-[12px] font-medium text-light-primary dark:text-dark-primary whitespace-nowrap shrink-0">
              <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                domain_add
              </span>
              You'll build a {problem.buildsName}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <select
            aria-label="Select language"
            value={language}
            onChange={(e) => setLanguage(e.target.value as Language)}
            className="rounded bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline text-[12px] font-medium text-light-on-surface dark:text-dark-on-surface py-1.5 pl-3 pr-7"
          >
            <option value="Python 3">Python 3</option>
            <option value="JavaScript">JavaScript</option>
          </select>
          <button
            type="button"
            disabled={!problem || busy !== null}
            onClick={() => runJudge('run')}
            className="px-3 py-1.5 rounded bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline text-[14px] font-medium text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container whitespace-nowrap disabled:opacity-50"
          >
            {busy === 'run' ? 'Running…' : 'Run'}
          </button>
          <button
            type="button"
            disabled={!problem || busy !== null}
            onClick={() => runJudge('submit')}
            className="px-4 py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[14px] font-medium hover:opacity-90 whitespace-nowrap disabled:opacity-50"
          >
            {busy === 'submit' ? 'Judging…' : 'Submit'}
          </button>
        </div>
      </div>
    </header>
  );

  if (loadError || !problem) {
    return (
      <div className="min-h-screen flex flex-col bg-light-background dark:bg-dark-background text-light-on-background dark:text-dark-on-background">
        {header}
        <main className="flex-1 flex items-center justify-center p-8">
          <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {loadError ?? 'Loading problem…'}
          </p>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-light-background dark:bg-dark-background text-light-on-background dark:text-dark-on-background">
      {header}

      <main className="flex-1 max-w-[1600px] w-full mx-auto grid grid-cols-1 lg:grid-cols-[440px_1fr] min-h-[720px]">
        {/* Left: statement */}
        <section
          aria-label="Problem statement"
          className="bg-light-surface dark:bg-dark-surface border-b lg:border-b-0 lg:border-r border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col gap-4 overflow-y-auto"
        >
          <div className="flex items-center gap-2 text-[12px] font-medium">
            <span className="text-light-on-surface dark:text-dark-on-surface">{problem.difficulty}</span>
            <span aria-hidden="true" className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
              ·
            </span>
            <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {problem.topic} · {problem.technique}
            </span>
          </div>

          <p className="text-[14px] leading-6 text-light-on-surface dark:text-dark-on-surface max-w-prose">
            {problem.statement}
          </p>

          {problem.examples.map((ex, i) => (
            <div
              key={i}
              className="p-3 rounded bg-light-background dark:bg-dark-background border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-1"
            >
              <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Example {i + 1}
              </span>
              <pre className="font-mono text-[12px] text-light-on-surface dark:text-dark-on-surface whitespace-pre-wrap">
                Input: {inputText(problem, ex.input)}
                {'\n'}Output: {fmt(ex.expected)}
              </pre>
            </div>
          ))}

          <div className="flex flex-col gap-1">
            <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Constraints
            </span>
            <ul className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant flex flex-col gap-1">
              {problem.constraints.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>

          {problem.expectedComplexity && (
            <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Target complexity: <span className="font-mono">{problem.expectedComplexity}</span>
            </p>
          )}
        </section>

        {/* Right: editor + results */}
        <div className="flex flex-col">
          <section
            aria-label="Code editor"
            className="flex-1 bg-dark-background text-dark-on-background p-5 font-mono text-[14px] leading-relaxed border-b border-light-outline-variant dark:border-dark-outline-variant flex flex-col"
          >
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-dark-outline-variant">
              <span className="font-mono text-[12px] text-dark-on-surface-variant">
                {language === 'Python 3' ? 'solution.py' : 'solution.js'}
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleReset}
                  className="font-mono text-[12px] text-dark-on-surface-variant hover:text-dark-on-surface"
                >
                  Reset code
                </button>
                <span className="font-mono text-[12px] text-dark-on-surface-variant">Auto-saved</span>
              </div>
            </div>
            <textarea
              aria-label="Solution code editor"
              value={code}
              onChange={(e) => handleCodeChange(e.target.value)}
              onKeyDown={handleKeyDown}
              spellCheck={false}
              className="flex-1 min-h-[300px] w-full bg-transparent border-0 focus:ring-0 p-0 font-mono text-[14px] leading-relaxed text-dark-on-surface resize-none outline-none"
            />
          </section>

          <section
            aria-label="Test results"
            className="bg-light-surface dark:bg-dark-surface p-5 flex flex-col gap-4"
          >
            {!user && !authLoading && (
              <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded bg-light-background dark:bg-dark-background border border-light-outline-variant dark:border-dark-outline-variant">
                <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {available ? 'Sign in with GitHub to run and submit your code.' : 'The judge server is not configured.'}
                </p>
                {available && (
                  <button
                    type="button"
                    onClick={signIn}
                    className="px-4 py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[14px] font-medium"
                  >
                    Sign in
                  </button>
                )}
              </div>
            )}

            {message && (
              <div className="p-3 rounded bg-light-background dark:bg-dark-background border border-light-error dark:border-dark-error text-[14px] text-light-error dark:text-dark-error">
                {message}
              </div>
            )}

            {!result ? (
              <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Click <strong>Run</strong> to test the examples or <strong>Submit</strong> to run every test and build{' '}
                <strong>{problem.buildsName}</strong>.
              </p>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-medium ${
                        accepted
                          ? 'bg-light-success dark:bg-dark-success text-light-on-success dark:text-dark-on-success'
                          : 'bg-light-error dark:bg-dark-error text-light-on-error dark:text-dark-on-error'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                        {accepted ? 'check_circle' : 'error'}
                      </span>
                      {verdictMessage(result)}
                    </span>
                    <span className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      {result.passed} / {result.total} cases passed
                      {result.runtimeMs > 0 ? ` · ${result.runtimeMs} ms` : ''}
                    </span>
                  </div>

                  {accepted && result.mode === 'submit' && (
                    <button
                      type="button"
                      onClick={() => navigate('/problems')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[14px] font-medium hover:opacity-90"
                    >
                      Back to problems
                    </button>
                  )}
                </div>

                {result.compileError && (
                  <pre className="p-3 rounded bg-light-background dark:bg-dark-background border border-light-error dark:border-dark-error font-mono text-[12px] whitespace-pre-wrap text-light-error dark:text-dark-error">
                    {result.compileError}
                  </pre>
                )}

                {result.mode === 'submit' && accepted && result.tier ? (
                  <div className="p-3 rounded bg-light-background dark:bg-dark-background border border-light-green-line dark:border-dark-green-line flex flex-col gap-0.5">
                    <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Tier achieved
                    </span>
                    <span className="text-[16px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                      {TIER_NAMES[result.tier - 1]} {result.upgraded ? '· new best saved' : '· already built at this tier or higher'}
                    </span>
                    {result.tierNote && (
                      <span className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {result.tierNote}
                      </span>
                    )}
                  </div>
                ) : null}

                {firstBad?.hidden && (
                  <div className="p-3 rounded bg-light-background dark:bg-dark-background border border-light-outline-variant dark:border-dark-outline-variant text-[14px] text-light-on-surface dark:text-dark-on-surface">
                    {firstBad.status === 'failed' && `Wrong answer on hidden test case #${firstBad.index + 1}.`}
                    {firstBad.status === 'error' && `Your code crashed on hidden test case #${firstBad.index + 1}.`}
                    {firstBad.status === 'timeout' && `Your code was too slow on hidden test case #${firstBad.index + 1}.`}
                  </div>
                )}

                {visibleCases.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {visibleCases.map((c, i) => (
                      <div
                        key={c.index}
                        className="p-3 rounded bg-light-background dark:bg-dark-background border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[12px] flex flex-col gap-1"
                      >
                        <div className="flex items-center justify-between">
                          <span>Example {i + 1}</span>
                          <span
                            className={
                              c.status === 'passed'
                                ? 'text-light-success dark:text-dark-success'
                                : 'text-light-error dark:text-dark-error'
                            }
                          >
                            {c.status === 'passed' ? 'Passed' : c.status === 'timeout' ? 'Too slow' : c.status === 'error' ? 'Error' : 'Failed'}
                          </span>
                        </div>
                        <pre className="whitespace-pre-wrap">Input: {inputText(problem, c.input)}</pre>
                        {c.status === 'error' ? (
                          <div className="text-light-error dark:text-dark-error">{c.error}</div>
                        ) : c.status === 'timeout' ? null : (
                          <>
                            <div>Output: {fmt(c.output)}</div>
                            <div className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                              Expected: {fmt(c.expected)}
                            </div>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </section>
        </div>
      </main>
    </div>
  );
};