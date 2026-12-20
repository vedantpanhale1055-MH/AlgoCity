import React, { useEffect, useState } from 'react';
import { useAlgoCity } from '../context/AlgoCityContext';
import { PROBLEMS } from '../data/cityData';
import { JudgeResult, Language } from '../types/algocity';
import { runProblemJudge } from '../utils/judge';
import { CatalogWorkspacePage } from './CatalogWorkspacePage';

interface ProblemWorkspacePageProps {
  slug: string;
}

const LegacyWorkspace: React.FC<ProblemWorkspacePageProps> = ({ slug }) => {
  const {
    navigate,
    settings,
    getCodeDraft,
    saveCodeDraft,
    recordSubmission,
    buildings,
    judgeOfflineDemo,
  } = useAlgoCity();

  const problem = PROBLEMS.find((p) => p.slug === slug) ?? PROBLEMS[0];
  const [language, setLanguage] = useState<Language>(settings.preferredLanguage);
  const [code, setCode] = useState<string>(() => getCodeDraft(problem.slug, settings.preferredLanguage));
  const [result, setResult] = useState<JudgeResult | null>(() => {
    // Show pre-solved accepted state for Course Schedule II or existing built building
    const isBuilt = buildings.some((b) => b.slug === problem.slug);
    if (isBuilt || problem.slug === 'course-schedule-ii') {
      return runProblemJudge(
        problem,
        getCodeDraft(problem.slug, settings.preferredLanguage),
        settings.preferredLanguage
      );
    }
    return null;
  });
  const [modeLabel, setModeLabel] = useState<'run' | 'submit'>('submit');
  const [hintOpened, setHintOpened] = useState(false);

  useEffect(() => {
    setCode(getCodeDraft(problem.slug, language));
  }, [problem.slug, language, getCodeDraft]);

  const handleCodeChange = (next: string) => {
    setCode(next);
    saveCodeDraft(problem.slug, language, next);
  };

  const handleRun = () => {
    setModeLabel('run');
    const res = runProblemJudge(problem, code, language);
    setResult(res);
  };

  const handleSubmit = () => {
    setModeLabel('submit');
    if (judgeOfflineDemo) {
      navigate('/404');
      return;
    }
    const res = runProblemJudge(problem, code, language);
    setResult(res);
    if (res.passed) {
      recordSubmission(problem.slug, res, code, language);
    }
  };

  const handleResetStarter = () => {
    const starter = language === 'Python 3' ? problem.starterPython : problem.starterJs;
    handleCodeChange(starter);
    setResult(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const spaces = language === 'Python 3' ? '    ' : '  ';
      const next = code.substring(0, start) + spaces + code.substring(end);
      handleCodeChange(next);
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + spaces.length;
      });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-background dark:bg-dark-background text-light-on-background dark:text-dark-on-background">
      {/* Workspace Contextual Header */}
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
              {problem.title}
            </h1>
            <span className="hidden md:inline-flex items-center gap-1 text-[12px] font-medium text-light-primary dark:text-dark-primary whitespace-nowrap shrink-0">
              <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                domain_add
              </span>
              You'll build a {problem.buildsName}
            </span>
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
              onClick={handleRun}
              className="px-3 py-1.5 rounded bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline text-[14px] font-medium text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container whitespace-nowrap"
            >
              Run
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              className="px-4 py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[14px] font-medium hover:opacity-90 whitespace-nowrap"
            >
              Submit
            </button>
          </div>
        </div>
      </header>

      {/* 3-Zone Desktop Workspace */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto grid grid-cols-1 lg:grid-cols-[440px_1fr] min-h-[720px]">
        {/* Left Zone: Statement, Examples, Constraints, Hints */}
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
              {problem.districtName} · {problem.topicTag}
            </span>
          </div>

          <p className="text-[14px] leading-6 text-light-on-surface dark:text-dark-on-surface max-w-prose">
            {problem.statement}
          </p>

          <div className="p-3 rounded bg-light-background dark:bg-dark-background border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-1">
            <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Example 1
            </span>
            <pre className="font-mono text-[12px] text-light-on-surface dark:text-dark-on-surface whitespace-pre-wrap">
              Input: {problem.exampleInput}
              {'\n'}Output: {problem.exampleOutput}
            </pre>
          </div>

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

          <details
            onToggle={(e) => {
              if ((e.currentTarget as HTMLDetailsElement).open) setHintOpened(true);
            }}
            className="rounded-xl bg-light-background dark:bg-dark-background border border-light-outline-variant dark:border-dark-outline-variant p-3"
          >
            <summary className="cursor-pointer text-[14px] font-medium text-light-on-surface dark:text-dark-on-surface flex items-center justify-between list-none">
              <span>
                Hint {hintOpened ? '(opened)' : '(disables no-hints badge)'}
              </span>
              <span
                className="material-symbols-outlined text-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant"
                aria-hidden="true"
              >
                expand_more
              </span>
            </summary>
            <p className="mt-2 text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {problem.hint}
            </p>
          </details>
        </section>

        {/* Right Zone: Code Editor + Results Panel */}
        <div className="flex flex-col">
          {/* Code Editor */}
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
                  onClick={handleResetStarter}
                  className="font-mono text-[12px] text-dark-on-surface-variant hover:text-dark-on-surface"
                >
                  Reset code
                </button>
                <span className="font-mono text-[12px] text-dark-on-surface-variant">
                  Auto-saved
                </span>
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

          {/* Results Panel */}
          <section
            aria-label="Test results"
            className="bg-light-surface dark:bg-dark-surface p-5 flex flex-col gap-4"
          >
            {!result ? (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Click <strong>Run</strong> to test sample cases or <strong>Submit</strong> to build{' '}
                  <strong>{problem.buildsName}</strong> in {problem.districtName}.
                </p>
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="px-4 py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[14px] font-medium"
                >
                  Submit &amp; Build
                </button>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3">
                    {result.passed ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-success dark:bg-dark-success text-light-on-success dark:text-dark-on-success text-[12px] font-medium">
                        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                          check_circle
                        </span>
                        {modeLabel === 'submit'
                          ? `Accepted · ${problem.buildsName} constructed!`
                          : 'Sample cases passed'}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-error dark:bg-dark-error text-light-on-error dark:text-dark-on-error text-[12px] font-medium">
                        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                          error
                        </span>
                        Needs attention
                      </span>
                    )}
                    <span className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      {result.passedCount} / {result.totalCount} cases passed
                    </span>
                  </div>

                  {result.passed && (
                    <button
                      type="button"
                      onClick={() => navigate('/city')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[14px] font-medium hover:opacity-90"
                    >
                      <span>View in city</span>
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        location_city
                      </span>
                    </button>
                  )}
                </div>

                {result.errorMessage && (
                  <div className="p-3 rounded bg-light-background dark:bg-dark-background border border-light-error dark:border-dark-error font-mono text-[12px] text-light-error dark:text-dark-error">
                    {result.errorMessage}
                  </div>
                )}

                {result.passed ? (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="p-3 rounded bg-light-background dark:bg-dark-background border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-0.5">
                      <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Runtime
                      </span>
                      <span className="font-mono text-[14px] font-medium text-light-on-surface dark:text-dark-on-surface tabular-nums">
                        {result.runtimeMs} ms · Beats {result.beatsPercent}%
                      </span>
                    </div>
                    <div className="p-3 rounded bg-light-background dark:bg-dark-background border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-0.5">
                      <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Memory
                      </span>
                      <span className="font-mono text-[14px] font-medium text-light-on-surface dark:text-dark-on-surface tabular-nums">
                        {result.memoryMb}
                      </span>
                    </div>
                    <div className="p-3 rounded bg-light-background dark:bg-dark-background border border-light-green-line dark:border-dark-green-line flex flex-col gap-0.5">
                      <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Tier achieved
                      </span>
                      <span className="text-[16px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                        {result.tierAchieved} ({result.complexity})
                      </span>
                    </div>
                  </div>
                ) : (
                  result.caseResults.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {result.caseResults.map((c) => (
                        <div
                          key={c.label}
                          className="p-3 rounded bg-light-background dark:bg-dark-background border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[12px]"
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span>{c.label}</span>
                            <span
                              className={
                                c.passed
                                  ? 'text-light-success dark:text-dark-success'
                                  : 'text-light-error dark:text-dark-error'
                              }
                            >
                              {c.passed ? 'Passed' : 'Failed'}
                            </span>
                          </div>
                          <div>Output: {c.actual}</div>
                          <div className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            Expected: {c.expected}
                          </div>
                        </div>
                      ))}
                    </div>
                  )
                )}
              </>
            )}
          </section>
        </div>
      </main>
    </div>
  );
};

// Built-in demo problems keep the old client-side flow; everything else comes from the problem bank.
export const ProblemWorkspacePage: React.FC<ProblemWorkspacePageProps> = ({ slug }) =>
  PROBLEMS.some((p) => p.slug === slug) ? <LegacyWorkspace slug={slug} /> : <CatalogWorkspacePage slug={slug} />;