import React, { useState } from 'react';
import { useAlgoCity } from '../context/AlgoCityContext';

export const SystemPages: React.FC = () => {
  const { navigate, setJudgeOfflineDemo } = useAlgoCity();
  const [retrying, setRetrying] = useState(false);
  const [judgeRestored, setJudgeRestored] = useState(false);

  const handleRetry = () => {
    setRetrying(true);
    setTimeout(() => {
      setRetrying(false);
      setJudgeRestored(true);
      setJudgeOfflineDemo(false);
    }, 600);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 gap-8 bg-light-background dark:bg-dark-background text-light-on-background dark:text-dark-on-background">
      {/* 404 Lost Plot with Fog */}
      <main className="w-full max-w-md rounded-2xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-8 text-center flex flex-col items-center gap-4 shadow-sm">
        <svg viewBox="0 0 200 120" className="w-44 h-auto" role="img" aria-label="Empty plot covered in fog">
          <polygon
            points="20,75 100,35 180,75 100,115"
            className="fill-light-fog dark:fill-dark-fog opacity-80 stroke-light-grey-line dark:stroke-dark-grey-line"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />
          <text
            x="86"
            y="79"
            className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant font-mono text-[14px]"
          >
            404
          </text>
        </svg>

        <div className="flex flex-col gap-1">
          <h1 className="text-[28px] leading-9 font-semibold text-light-on-surface dark:text-dark-on-surface">
            This street doesn't exist yet
          </h1>
          <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Looks like this plot is still under fog. Head back to your city to keep building.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('/city')}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[14px] font-medium hover:opacity-90"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            arrow_back
          </span>
          <span>Back to my city</span>
        </button>
      </main>

      {/* Judge Unavailable / Retry System State */}
      <section
        aria-label="Judge status"
        className="w-full max-w-md rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-4 flex items-center justify-between gap-3"
      >
        <div className="flex items-center gap-3">
          <span
            className={`material-symbols-outlined text-[20px] ${
              judgeRestored
                ? 'text-light-success dark:text-dark-success'
                : 'text-light-warning dark:text-dark-warning'
            }`}
            aria-hidden="true"
          >
            {judgeRestored ? 'cloud_done' : 'cloud_off'}
          </span>
          <div className="flex flex-col">
            <span className="text-[16px] font-semibold text-light-on-surface dark:text-dark-on-surface">
              {judgeRestored ? 'Judge is ready' : 'Judge is taking a breather'}
            </span>
            <span className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {judgeRestored ? 'All runners online.' : 'Your code is saved safely.'}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={handleRetry}
          disabled={retrying}
          className="px-3 py-1.5 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline text-[12px] font-medium text-light-on-surface dark:text-dark-on-surface shrink-0 hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high"
        >
          {retrying ? 'Checking...' : judgeRestored ? 'Done' : 'Retry'}
        </button>
      </section>
    </div>
  );
};
