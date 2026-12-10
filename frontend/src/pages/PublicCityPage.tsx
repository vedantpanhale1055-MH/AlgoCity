import React, { useState } from 'react';
import { useAlgoCity } from '../context/AlgoCityContext';

interface PublicCityPageProps {
  handle: string;
}

export const PublicCityPage: React.FC<PublicCityPageProps> = ({ handle }) => {
  const {
    navigate,
    builders,
    cheeredHandles,
    toggleCheer,
    settings,
    totalBuildingsCount,
    streakDays,
  } = useAlgoCity();
  const [copiedLink, setCopiedLink] = useState(false);

  const cleanHandle = handle.replace(/^@/, '');
  const builder = builders.find((b) => b.handle === cleanHandle) ?? builders[builders.length - 1];
  const isOwnCity = builder.handle === settings.handle;
  const cheered = Boolean(cheeredHandles[builder.handle]);

  const buildingsDisplay = isOwnCity ? totalBuildingsCount : builder.buildingsCount;
  const streakDisplay = isOwnCity ? streakDays : builder.streakDays;

  const handleCopyLink = () => {
    const url = `${window.location.origin}/u/${builder.handle}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 1500);
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-background dark:bg-dark-background text-light-on-background dark:text-dark-on-background">
      {/* Visitor Header */}
      <header className="bg-light-surface dark:bg-dark-surface border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="max-w-6xl mx-auto px-4 xl:px-6 py-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/city')}
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[16px] font-semibold shrink-0"
              aria-label="Back to My City"
            >
              {builder.initials}
            </button>
            <div className="flex flex-col">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-[20px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                  @{builder.handle}
                </h1>
                <span className="text-[12px] font-medium text-light-primary dark:text-dark-primary tabular-nums">
                  {buildingsDisplay} Buildings · {builder.landmarksCount} Landmarks
                </span>
              </div>
              <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {builder.bio.replace(/\d+d streak/, `${streakDisplay}d streak`)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => toggleCheer(builder.handle)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded border text-[14px] font-medium transition-colors whitespace-nowrap ${
                cheered
                  ? 'bg-light-primary-container dark:bg-dark-primary-container border-light-primary dark:border-dark-primary text-light-on-primary-container dark:text-dark-on-primary-container'
                  : 'bg-light-surface dark:bg-dark-surface border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container'
              }`}
            >
              <span
                className="material-symbols-outlined text-[18px] text-light-gold-line dark:text-dark-gold-line"
                style={{ fontVariationSettings: "'FILL' 1" }}
                aria-hidden="true"
              >
                celebration
              </span>
              <span className="tabular-nums">Cheer ({builder.cheers})</span>
            </button>

            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline text-[14px] font-medium text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                link
              </span>
              <span>{copiedLink ? 'Copied!' : 'Copy link'}</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('/onboarding')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[14px] font-medium hover:opacity-90 whitespace-nowrap"
            >
              Build your own city
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 xl:px-6 py-6 flex flex-col gap-6">
        {/* Badges Strip (clean unboxed typographic row) */}
        <div className="flex flex-wrap items-center gap-4 text-[13px] font-medium text-light-on-surface dark:text-dark-on-surface">
          <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Earned badges:
          </span>
          {builder.earnedBadges.map((badge, idx) => (
            <React.Fragment key={badge.title}>
              {idx > 0 && (
                <span aria-hidden="true" className="text-light-outline dark:text-dark-outline">
                  ·
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <span
                  className={`material-symbols-outlined text-[16px] ${
                    badge.color === 'gold'
                      ? 'text-light-gold-line dark:text-dark-gold-line'
                      : badge.color === 'green'
                        ? 'text-light-green-line dark:text-dark-green-line'
                        : 'text-light-primary dark:text-dark-primary'
                  }`}
                  style={badge.color === 'gold' ? { fontVariationSettings: "'FILL' 1" } : undefined}
                  aria-hidden="true"
                >
                  {badge.icon}
                </span>
                <span>{badge.title}</span>
              </span>
            </React.Fragment>
          ))}
        </div>

        {/* Read-Only Public City Canvas */}
        <section
          aria-label="Public city canvas"
          className="rounded-2xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col items-center justify-center min-h-[360px]"
        >
          <svg
            viewBox="0 0 760 360"
            className="w-full max-w-3xl h-auto"
            role="img"
            aria-label={`Read-only isometric city of @${builder.handle}`}
          >
            <polygon
              points="100,220 380,85 660,220 380,340"
              className="fill-light-background dark:fill-dark-background stroke-light-outline dark:stroke-dark-outline"
              strokeWidth="1.5"
            />
            <path
              d="M 240,210 L 380,185 L 510,220"
              className="stroke-light-gold-line dark:stroke-dark-gold-line line-pulse"
              strokeWidth="3.5"
              fill="none"
            />
            <path
              d="M 380,185 L 430,145"
              className="stroke-light-green-line dark:stroke-dark-green-line"
              strokeWidth="3"
              fill="none"
            />
            {/* Landmark */}
            <polygon points="218,210 240,221 240,120 218,109" className="fill-light-primary dark:fill-dark-primary" />
            <polygon
              points="240,221 262,210 262,109 240,120"
              className="fill-light-accent dark:fill-dark-accent opacity-85"
            />
            <polygon points="218,109 240,98 262,109 240,120" className="fill-light-gold-line dark:fill-dark-gold-line" />
            <rect x="224" y="135" width="6" height="8" rx="1" className="fill-window-lit" />
            <rect x="224" y="155" width="6" height="8" rx="1" className="fill-window-lit" />
            {/* Tower */}
            <polygon points="358,185 380,196 380,105 358,94" className="fill-light-primary dark:fill-dark-primary" />
            <polygon
              points="380,196 402,185 402,94 380,105"
              className="fill-light-accent dark:fill-dark-accent opacity-85"
            />
            <rect x="365" y="120" width="5" height="7" rx="1" className="fill-window-lit" />
            <rect x="365" y="138" width="5" height="7" rx="1" className="fill-window-lit" />
            {/* Skyscraper */}
            <polygon
              points="488,220 510,231 510,135 488,124"
              className="fill-light-green-line dark:fill-dark-green-line"
            />
            <polygon
              points="510,231 532,220 532,124 510,135"
              className="fill-light-success dark:fill-dark-success opacity-80"
            />
            <rect x="495" y="150" width="5" height="7" rx="1" className="fill-window-lit" />
            <rect x="495" y="168" width="5" height="7" rx="1" className="fill-window-lit" />
          </svg>
        </section>

        {/* Top Optimizations */}
        <section aria-label="Top optimizations" className="flex flex-col gap-3">
          <h2 className="text-[20px] font-semibold text-light-on-surface dark:text-dark-on-surface">
            Top optimization stories
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
            {builder.highlights.map((item) => (
              <article
                key={item.buildingName}
                className="h-full rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-4 flex flex-col gap-2"
              >
                <span className="text-[16px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                  {item.buildingName}
                </span>
                <span className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  {item.transition}
                </span>
                <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {item.summary}
                </p>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};
