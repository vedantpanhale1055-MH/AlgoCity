import React, { useEffect, useState } from 'react';
import { TopNav } from '../components/TopNav';
import { useAlgoCity } from '../context/AlgoCityContext';

export const DailyChallengePage: React.FC = () => {
  const { navigate, streakDays, dailyCompleted } = useAlgoCity();
  const [secondsLeft, setSecondsLeft] = useState(17 * 3600 + 24 * 60 + 12);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 86400));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const hh = String(Math.floor(secondsLeft / 3600)).padStart(2, '0');
  const mm = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  const displayStreak = dailyCompleted ? streakDays + 1 : streakDays;

  return (
    <div className="min-h-screen flex flex-col bg-light-background dark:bg-dark-background text-light-on-background dark:text-dark-on-background">
      <TopNav active="daily" />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 xl:px-6 py-8 flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[28px] leading-9 font-semibold text-light-on-surface dark:text-dark-on-surface">
              Today's Challenge
            </h1>
            <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Keep your city lit. Solve one problem today to grow your Graph District.
            </p>
          </div>
          <div className="px-3 py-2 rounded bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[12px] text-light-on-surface dark:text-dark-on-surface tabular-nums">
            Next challenge in {hh}:{mm}:{ss}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6 items-start">
          {/* Today's Problem Card + Reward Preview */}
          <article className="rounded-2xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2 text-[12px] font-medium">
              <span className="text-light-primary dark:text-dark-primary">
                Graph District · Medium
              </span>
              <span className="font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Dec 10
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <h2 className="text-[20px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                Course Schedule II
              </h2>
              <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Order courses respecting prerequisites using topological sort. Optimal solutions unlock a Tower-tier building.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-light-background dark:bg-dark-background border border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center justify-center w-9 h-9 rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container">
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    {dailyCompleted ? 'check_circle' : 'domain_add'}
                  </span>
                </span>
                <div className="flex flex-col">
                  <span className="text-[16px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                    {dailyCompleted ? 'Topological Tower constructed!' : 'Grows the Graph District'}
                  </span>
                  <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Places Topological Tower + lights 2 windows
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate('/problems/course-schedule-ii')}
                className="px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[14px] font-medium hover:opacity-90 shrink-0 whitespace-nowrap"
              >
                {dailyCompleted ? 'Review solution' : "Solve today's problem"}
              </button>
            </div>
          </article>

          {/* Streak Calendar */}
          <aside className="rounded-2xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[16px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                December Streak
              </h2>
              <span className="inline-flex items-center gap-1 font-mono text-[14px] font-medium text-light-on-surface dark:text-dark-on-surface tabular-nums">
                <span
                  className="material-symbols-outlined text-[18px] text-light-gold-line dark:text-dark-gold-line"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                  aria-hidden="true"
                >
                  local_fire_department
                </span>
                {displayStreak}d
              </span>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center font-mono text-[12px]">
              {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, idx) => (
                <span
                  key={`${day}-${idx}`}
                  className="text-light-on-surface-variant dark:text-dark-on-surface-variant py-1"
                >
                  {day}
                </span>
              ))}

              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
                <span
                  key={d}
                  className="p-1.5 rounded bg-light-green-line dark:bg-dark-green-line text-light-on-success dark:text-dark-on-success tabular-nums"
                >
                  {d}
                </span>
              ))}

              <span
                className={`p-1.5 rounded font-semibold tabular-nums ${
                  dailyCompleted
                    ? 'bg-light-green-line dark:bg-dark-green-line text-light-on-success dark:text-dark-on-success'
                    : 'bg-light-primary-container dark:bg-dark-primary-container border border-light-primary dark:border-dark-primary text-light-on-primary-container dark:text-dark-on-primary-container'
                }`}
              >
                10
              </span>

              {[11, 12, 13, 14].map((d) => (
                <span
                  key={d}
                  className="p-1.5 rounded bg-light-background dark:bg-dark-background text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums"
                >
                  {d}
                </span>
              ))}
            </div>

            <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant text-balance">
              Missed a day? Your city simply rests—your buildings are always waiting for you.
            </p>
          </aside>
        </div>
      </main>
    </div>
  );
};
