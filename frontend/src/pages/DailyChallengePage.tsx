import React, { useEffect, useState } from 'react';
import { apiEnabled, apiGet } from '../api';
import { TopNav } from '../components/TopNav';
import { useAlgoCity } from '../context/AlgoCityContext';
import { CatalogSummary } from '../types/catalogTypes';

const DAY_MS = 86_400_000;

export const DailyChallengePage: React.FC = () => {
  const { navigate } = useAlgoCity();
  const [problems, setProblems] = useState<CatalogSummary[] | null>(null);
  const [error, setError] = useState(!apiEnabled);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!apiEnabled) return;
    let cancelled = false;
    apiGet<{ problems: CatalogSummary[] }>('/catalog')
      .then((res) => !cancelled && setProblems(res.problems))
      .catch(() => !cancelled && setError(true));
    return () => {
      cancelled = true;
    };
  }, []);

  // Same problem for everyone, changing at 00:00 UTC.
  const problem = problems?.length ? problems[Math.floor(now / DAY_MS) % problems.length] : null;
  const left = Math.floor((DAY_MS - (now % DAY_MS)) / 1000);
  const time = [left / 3600, (left % 3600) / 60, left % 60]
    .map((n) => String(Math.floor(n)).padStart(2, '0'))
    .join(':');

  return (
    <div className="min-h-screen flex flex-col bg-light-background dark:bg-dark-background text-light-on-background dark:text-dark-on-background">
      <TopNav active="daily" />

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-8 flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-[28px] leading-9 font-semibold">Today's Challenge</h1>
          <span className="font-mono text-[14px] tabular-nums">Next in {time}</span>
        </div>

        <section className="rounded-2xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col gap-4">
          {problem ? (
            <>
              <span className="text-[12px] font-medium text-light-primary dark:text-dark-primary">
                {problem.topic} · {problem.difficulty}
              </span>
              <h2 className="text-[20px] font-semibold">{problem.title}</h2>
              <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-pre-line">
                {problem.statement}
              </p>
              <button
                type="button"
                onClick={() => navigate(`/problems/${problem.slug}`)}
                className="self-start px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[14px] font-medium hover:opacity-90"
              >
                Solve it
              </button>
            </>
          ) : (
            <p className="text-[14px]">
              {error ? "Could not load today's challenge." : problems ? 'No problems yet.' : 'Loading…'}
            </p>
          )}
        </section>
      </main>
    </div>
  );
};