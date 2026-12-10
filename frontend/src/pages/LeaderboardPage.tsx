import React, { useState } from 'react';
import { TopNav } from '../components/TopNav';
import { useAlgoCity } from '../context/AlgoCityContext';

export const LeaderboardPage: React.FC = () => {
  const { navigate, builders, totalBuildingsCount, upgradesCount, settings } = useAlgoCity();
  const [tab, setTab] = useState<'weekly' | 'featured'>('weekly');

  const topThree = builders.slice(0, 3);
  const runners = builders.filter((b) => b.handle !== settings.handle && b.rank > 3);

  return (
    <div className="min-h-screen flex flex-col bg-light-background dark:bg-dark-background text-light-on-background dark:text-dark-on-background">
      <TopNav active="leaderboard" />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 xl:px-6 py-8 flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[28px] leading-9 font-semibold text-light-on-surface dark:text-dark-on-surface">
              Leaderboard
            </h1>
            <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Celebrating builders climbing the skyline this week.
            </p>
          </div>

          <div
            role="tablist"
            className="inline-flex p-1 rounded bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant gap-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'weekly'}
              onClick={() => setTab('weekly')}
              className={`px-3 py-1 rounded-sm text-[14px] font-medium whitespace-nowrap transition-colors ${
                tab === 'weekly'
                  ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              Weekly
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'featured'}
              onClick={() => setTab('featured')}
              className={`px-3 py-1 rounded-sm text-[14px] font-medium whitespace-nowrap transition-colors ${
                tab === 'featured'
                  ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              City of the Week
            </button>
          </div>
        </div>

        {tab === 'featured' && (
          <section className="rounded-2xl bg-light-surface dark:bg-dark-surface border border-light-gold-line dark:border-dark-gold-line p-6 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex flex-col gap-2">
              <span className="text-[12px] font-medium text-light-gold-line dark:text-dark-gold-line">
                City of the Week · @maya_codes
              </span>
              <h2 className="text-[20px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                Maya Chen's Graph &amp; DP Metropolis
              </h2>
              <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {topThree[0]?.featuredReason ?? '12 gold optimization lines across Graph & DP districts'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/u/maya_codes')}
              className="px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[14px] font-medium hover:opacity-90 shrink-0"
            >
              Explore @maya_codes
            </button>
          </section>
        )}

        {/* Top-3 Podium */}
        <section aria-label="Top 3 builders" className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
          {topThree.map((builder, idx) => {
            const isFirst = idx === 0;
            const iconName = idx === 0 ? 'location_city' : idx === 1 ? 'apartment' : 'domain';
            const iconColor =
              idx === 1
                ? 'text-light-green-line dark:text-dark-green-line'
                : 'text-light-primary dark:text-dark-primary';

            return (
              <button
                key={builder.handle}
                type="button"
                onClick={() => navigate(`/u/${builder.handle}`)}
                className={`text-left h-full rounded-2xl bg-light-surface dark:bg-dark-surface border p-4 flex flex-col gap-3 transition-all ${
                  isFirst
                    ? 'border-light-gold-line dark:border-dark-gold-line hover:shadow-md'
                    : 'border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[14px] font-medium text-light-on-surface dark:text-dark-on-surface tabular-nums">
                    #{builder.rank} · @{builder.handle}
                  </span>
                  {builder.rankDelta && (
                    <span className="text-[12px] font-medium text-light-success dark:text-dark-success">
                      {builder.rankDelta}
                    </span>
                  )}
                </div>

                <div className="h-24 rounded bg-light-background dark:bg-dark-background border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center">
                  <span className={`material-symbols-outlined text-[36px] ${iconColor}`} aria-hidden="true">
                    {iconName}
                  </span>
                </div>

                <span className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  {builder.buildingsCount} buildings · {builder.landmarksCount} landmarks
                </span>
              </button>
            );
          })}
        </section>

        {/* Ranked List with Pinned You Row */}
        <section
          aria-label="Rankings"
          className="rounded-2xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant divide-y divide-light-outline-variant dark:divide-dark-outline-variant overflow-hidden"
        >
          {/* Pinned You Row */}
          <button
            type="button"
            onClick={() => navigate(`/u/${settings.handle}`)}
            className="w-full text-left p-4 bg-light-primary-container dark:bg-dark-primary-container flex items-center justify-between gap-3 hover:opacity-95"
          >
            <div className="flex items-center gap-3">
              <span className="font-mono text-[14px] font-medium text-light-on-primary-container dark:text-dark-on-primary-container tabular-nums">
                #14
              </span>
              <span className="text-[16px] font-semibold text-light-on-primary-container dark:text-dark-on-primary-container">
                @{settings.handle} (You)
              </span>
              <span className="text-[12px] font-medium text-light-success dark:text-dark-success">
                +5 places
              </span>
            </div>
            <span className="font-mono text-[12px] text-light-on-primary-container dark:text-dark-on-primary-container tabular-nums">
              {totalBuildingsCount} buildings · {upgradesCount} upgrades
            </span>
          </button>

          {runners.map((b) => (
            <button
              key={b.handle}
              type="button"
              onClick={() => navigate(`/u/${b.handle}`)}
              className="w-full text-left p-4 flex items-center justify-between gap-3 hover:bg-light-background dark:hover:bg-dark-background transition-colors"
            >
              <div className="flex items-center gap-3">
                <span className="font-mono text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  #{b.rank}
                </span>
                <span className="text-[16px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                  @{b.handle}
                </span>
              </div>
              <span className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {b.buildingsCount} buildings · {b.upgradesCount} upgrades
              </span>
            </button>
          ))}
        </section>
      </main>
    </div>
  );
};
