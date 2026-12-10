import React, { useState } from 'react';
import { useAlgoCity } from '../context/AlgoCityContext';
import { Language } from '../types/algocity';

export const OnboardingPage: React.FC = () => {
  const { navigate, settings, updateSettings, signIn } = useAlgoCity();
  const [selectedLang, setSelectedLang] = useState<Language>(settings.preferredLanguage);
  const [selectedGoal, setSelectedGoal] = useState<'interview' | 'learning'>(settings.goal);

  const handleStart = (skipToCity: boolean) => {
    signIn();
    updateSettings({ preferredLanguage: selectedLang, goal: selectedGoal });
    if (skipToCity) {
      navigate('/city');
    } else {
      navigate('/problems/two-sum');
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 xl:p-8 bg-light-background dark:bg-dark-background text-light-on-background dark:text-dark-on-background">
      {/* Subtle Empty City Preview Card */}
      <div className="w-full max-w-3xl mb-6 rounded-2xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="text-[12px] font-medium text-light-primary dark:text-dark-primary">
            Your starter plot
          </span>
          <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Two ghost buildings are waiting in Arrays &amp; Hashing. Solve your first problem to place one.
          </p>
        </div>
        <svg viewBox="0 0 220 110" className="w-48 h-auto shrink-0" aria-hidden="true">
          <polygon
            points="15,65 110,18 205,65 110,104"
            className="fill-light-fog dark:fill-dark-fog opacity-70 stroke-light-outline dark:stroke-dark-outline"
            strokeWidth="1.5"
            strokeDasharray="4 3"
          />
          <polygon
            points="65,65 82,56 99,65 82,74"
            className="fill-light-surface dark:fill-dark-surface stroke-light-grey-line dark:stroke-dark-grey-line"
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />
          <polygon
            points="65,65 82,74 82,42 65,33"
            className="fill-light-surface dark:fill-dark-surface opacity-70 stroke-light-grey-line dark:stroke-dark-grey-line"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          <polygon
            points="122,55 138,47 154,55 138,63"
            className="fill-light-surface dark:fill-dark-surface stroke-light-grey-line dark:stroke-dark-grey-line"
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />
          <polygon
            points="122,55 138,63 138,34 122,26"
            className="fill-light-surface dark:fill-dark-surface opacity-70 stroke-light-grey-line dark:stroke-dark-grey-line"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
        </svg>
      </div>

      {/* Centered Onboarding Card */}
      <main className="w-full max-w-lg rounded-2xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-8 shadow-sm flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center w-6 h-6 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary">
              <span
                className="material-symbols-outlined text-[16px]"
                style={{ fontVariationSettings: "'FILL' 1" }}
                aria-hidden="true"
              >
                location_city
              </span>
            </span>
            <span className="text-[16px] font-semibold text-light-on-surface dark:text-dark-on-surface">
              AlgoCity
            </span>
          </div>

          <div
            className="flex items-center gap-2"
            role="progressbar"
            aria-valuenow={2}
            aria-valuemin={1}
            aria-valuemax={3}
            aria-label="Onboarding step 2 of 3"
          >
            <span className="w-2 h-2 rounded-full bg-light-primary dark:bg-dark-primary" />
            <span className="w-4 h-2 rounded-full bg-light-primary dark:bg-dark-primary" />
            <span className="w-2 h-2 rounded-full bg-light-outline dark:bg-dark-outline" />
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <h1 className="text-[28px] leading-9 font-semibold text-light-on-surface dark:text-dark-on-surface">
            Pick your language
          </h1>
          <p className="text-[14px] leading-5 text-light-on-surface-variant dark:text-dark-on-surface-variant">
            We'll drop you straight into your first starter problem so you can place your first building right away.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Preferred language
          </span>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setSelectedLang('Python 3')}
              className={`p-4 rounded-xl text-left flex flex-col gap-1 border transition-colors ${
                selectedLang === 'Python 3'
                  ? 'bg-light-primary-container dark:bg-dark-primary-container border-light-primary dark:border-dark-primary'
                  : 'bg-light-background dark:bg-dark-background border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary'
              }`}
            >
              <span
                className={`text-[16px] font-semibold ${
                  selectedLang === 'Python 3'
                    ? 'text-light-on-primary-container dark:text-dark-on-primary-container'
                    : 'text-light-on-surface dark:text-dark-on-surface'
                }`}
              >
                Python
              </span>
              <span
                className={`font-mono text-[12px] ${
                  selectedLang === 'Python 3'
                    ? 'text-light-on-primary-container dark:text-dark-on-primary-container'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                Python 3.12
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedLang('JavaScript')}
              className={`p-4 rounded-xl text-left flex flex-col gap-1 border transition-colors ${
                selectedLang === 'JavaScript'
                  ? 'bg-light-primary-container dark:bg-dark-primary-container border-light-primary dark:border-dark-primary'
                  : 'bg-light-background dark:bg-dark-background border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary'
              }`}
            >
              <span
                className={`text-[16px] font-semibold ${
                  selectedLang === 'JavaScript'
                    ? 'text-light-on-primary-container dark:text-dark-on-primary-container'
                    : 'text-light-on-surface dark:text-dark-on-surface'
                }`}
              >
                JavaScript
              </span>
              <span
                className={`font-mono text-[12px] ${
                  selectedLang === 'JavaScript'
                    ? 'text-light-on-primary-container dark:text-dark-on-primary-container'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                Node 20
              </span>
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Goal (optional)
          </span>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setSelectedGoal('interview')}
              className={`p-3 rounded-xl border text-left flex items-center gap-2 transition-colors ${
                selectedGoal === 'interview'
                  ? 'bg-light-primary-container dark:bg-dark-primary-container border-light-primary dark:border-dark-primary'
                  : 'bg-light-surface dark:bg-dark-surface border-light-outline dark:border-dark-outline hover:border-light-primary dark:hover:border-dark-primary'
              }`}
            >
              <span className="material-symbols-outlined text-[18px] text-light-primary dark:text-dark-primary" aria-hidden="true">
                work
              </span>
              <span className="text-[14px] font-medium text-light-on-surface dark:text-dark-on-surface">
                Interview prep
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedGoal('learning')}
              className={`p-3 rounded-xl border text-left flex items-center gap-2 transition-colors ${
                selectedGoal === 'learning'
                  ? 'bg-light-primary-container dark:bg-dark-primary-container border-light-primary dark:border-dark-primary'
                  : 'bg-light-surface dark:bg-dark-surface border-light-outline dark:border-dark-outline hover:border-light-primary dark:hover:border-dark-primary'
              }`}
            >
              <span className="material-symbols-outlined text-[18px] text-light-primary dark:text-dark-primary" aria-hidden="true">
                school
              </span>
              <span className="text-[14px] font-medium text-light-on-surface dark:text-dark-on-surface">
                Learning
              </span>
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant">
          <button
            type="button"
            onClick={() => handleStart(true)}
            className="px-3 py-2 rounded text-[14px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
          >
            Skip for now
          </button>
          <button
            type="button"
            onClick={() => handleStart(false)}
            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[14px] font-medium hover:opacity-90 whitespace-nowrap shrink-0"
          >
            <span>Start starter problem</span>
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_forward
            </span>
          </button>
        </div>
      </main>
    </div>
  );
};
