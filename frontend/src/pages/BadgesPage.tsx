import React, { useState } from 'react';
import { TopNav } from '../components/TopNav';
import { useAlgoCity } from '../context/AlgoCityContext';
import { BadgeItem } from '../types/algocity';

export const BadgesPage: React.FC = () => {
  const { navigate, badges } = useAlgoCity();
  const [selectedBadge, setSelectedBadge] = useState<BadgeItem | null>(null);

  const earnedCount = badges.filter((b) => Boolean(b.earnedDate)).length;

  return (
    <div className="min-h-screen flex flex-col bg-light-background dark:bg-dark-background text-light-on-background dark:text-dark-on-background">
      <TopNav active="profile" />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 xl:px-6 py-8 flex flex-col gap-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-[28px] leading-9 font-semibold text-light-on-surface dark:text-dark-on-surface">
              Trophy Hall
            </h1>
            <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {earnedCount} of 12 badges earned · Rare landmarks illuminate your skyline.
            </p>
          </div>

          <div className="inline-flex p-1 rounded bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant gap-1">
            <button
              type="button"
              onClick={() => navigate('/settings')}
              className="px-3 py-1 rounded-sm text-[14px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
            >
              Settings
            </button>
            <button
              type="button"
              onClick={() => navigate('/badges')}
              className="px-3 py-1 rounded-sm text-[14px] font-medium bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container"
            >
              Trophy Hall
            </button>
          </div>
        </div>

        {selectedBadge && (
          <div className="rounded-xl bg-light-surface dark:bg-dark-surface border border-light-primary dark:border-dark-primary p-4 flex items-center justify-between gap-4">
            <div className="flex flex-col gap-0.5">
              <span className="text-[16px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                {selectedBadge.title}
              </span>
              <span className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {selectedBadge.description}
                {selectedBadge.lockedHint ? ` — ${selectedBadge.lockedHint}` : ''}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setSelectedBadge(null)}
              className="text-[12px] font-medium text-light-primary dark:text-dark-primary hover:underline shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Badges Grid */}
        <section aria-label="Badges" className="flex flex-col gap-3">
          <h2 className="text-[20px] font-semibold text-light-on-surface dark:text-dark-on-surface">
            City Badges
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
            {badges.map((badge) => {
              const earned = Boolean(badge.earnedDate);
              const borderClass = !earned
                ? 'border-dashed border-light-outline dark:border-dark-outline'
                : badge.accent === 'green'
                  ? 'border-light-green-line dark:border-dark-green-line'
                  : badge.accent === 'gold'
                    ? 'border-light-gold-line dark:border-dark-gold-line'
                    : 'border-light-primary dark:border-dark-primary';

              const iconWrapClass = !earned
                ? 'border border-light-outline dark:border-dark-outline text-light-on-surface-variant dark:text-dark-on-surface-variant'
                : badge.accent === 'green'
                  ? 'bg-light-success dark:bg-dark-success text-light-on-success dark:text-dark-on-success'
                  : badge.accent === 'gold'
                    ? 'bg-light-gold-line dark:bg-dark-gold-line text-light-on-warning dark:text-dark-on-warning'
                    : 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container';

              return (
                <button
                  key={badge.id}
                  type="button"
                  onClick={() => setSelectedBadge(badge)}
                  className={`text-left h-full rounded-xl bg-light-surface dark:bg-dark-surface border ${borderClass} p-4 flex flex-col gap-2 hover:shadow-sm transition-shadow`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full ${iconWrapClass}`}>
                      <span
                        className="material-symbols-outlined text-[20px]"
                        style={earned ? { fontVariationSettings: "'FILL' 1" } : undefined}
                        aria-hidden="true"
                      >
                        {badge.icon}
                      </span>
                    </span>
                    <span className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {earned ? `Earned ${badge.earnedDate}` : 'Locked'}
                    </span>
                  </div>
                  <h3 className="text-[16px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                    {badge.title}
                  </h3>
                  <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {badge.description}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Rare Landmarks */}
        <section aria-label="Rare landmarks" className="flex flex-col gap-3">
          <h2 className="text-[20px] font-semibold text-light-on-surface dark:text-dark-on-surface">
            Rare Landmarks
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => navigate('/city')}
              className="text-left rounded-xl bg-light-surface dark:bg-dark-surface border border-light-gold-line dark:border-dark-gold-line p-4 flex items-center gap-4 hover:shadow-sm transition-shadow"
            >
              <span className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container shrink-0">
                <span
                  className="material-symbols-outlined text-[28px] text-light-gold-line dark:text-dark-gold-line"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                  aria-hidden="true"
                >
                  crown
                </span>
              </span>
              <div className="flex flex-col gap-0.5">
                <h3 className="text-[16px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                  Two Sum Spire
                </h3>
                <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Gold crown · Optimal O(n) hash solution.
                </p>
              </div>
            </button>
          </div>
        </section>
      </main>
    </div>
  );
};
