import React, { useState } from 'react';
import { TopNav } from '../components/TopNav';
import { TopicDistrict, TopicDistrictsSvg, TopicPlotPanel, useTopicCity } from '../components/TopicDistricts';
import { useAlgoCity } from '../context/AlgoCityContext';

const card = 'bg-light-surface dark:bg-dark-surface border-light-outline-variant dark:border-dark-outline-variant';
const muted = 'text-light-on-surface-variant dark:text-dark-on-surface-variant';

export const PublicCityPage: React.FC<{ handle: string }> = ({ handle }) => {
  const { navigate } = useAlgoCity();
  const name = handle.replace(/^@/, '').toLowerCase();
  const { districts, mapHeight, loading, notFound, error } = useTopicCity(name);
  const [activeId, setActiveId] = useState<TopicDistrict['id'] | null>(null);
  const [slug, setSlug] = useState<string | null>(null);

  const plots = districts.flatMap((d) => d.plots);
  const built = plots.filter((p) => p.tier > 0).length;
  const selected = plots.find((p) => p.problem.slug === slug);

  const status = notFound
    ? `No builder called @${name}.`
    : error
      ? 'Couldn’t load this city. Reload to try again.'
      : loading
        ? 'Loading city…'
        : districts.length === 0
          ? 'No districts to show yet.'
          : null;

  return (
    <div className="min-h-screen flex flex-col bg-light-background dark:bg-dark-background text-light-on-background dark:text-dark-on-background">
      <TopNav active="city" />

      <section aria-label="City summary" className={`border-b ${card}`}>
        <div className="max-w-[1600px] mx-auto px-4 xl:px-6 py-3 flex flex-wrap items-baseline gap-3">
          <h1 className="text-[20px] font-semibold">@{name}’s City</h1>
          {!status && (
            <span className={`text-[14px] tabular-nums ${muted}`}>
              {built} of {plots.length} buildings built
            </span>
          )}
        </div>
      </section>

      {status ? (
        <main className="flex-1 flex flex-col items-center justify-center gap-3 p-8">
          <p className={`text-[14px] ${muted}`}>{status}</p>
          {notFound && (
            <button
              type="button"
              onClick={() => navigate('/problems')}
              className="text-[14px] font-medium text-light-primary dark:text-dark-primary hover:underline"
            >
              Start your own city
            </button>
          )}
        </main>
      ) : (
        <main className="flex-1 max-w-[1600px] w-full mx-auto grid grid-cols-1 xl:grid-cols-[1fr_368px]">
          <section aria-label="City map" className="city-grid-bg min-h-[420px] flex items-center justify-center p-4">
            <svg
              viewBox={`0 0 940 ${mapHeight}`}
              className="w-full h-auto max-w-[1100px] select-none"
              role="group"
              aria-label={`Isometric map of ${name}’s city`}
            >
              <TopicDistrictsSvg
                districts={districts}
                activeId={activeId}
                selectedSlug={slug}
                onSelectDistrict={(id) => setActiveId(activeId === id ? null : id)}
                onSelectPlot={setSlug}
              />
            </svg>
          </section>
          <aside aria-label="Building details" className={`p-4 flex flex-col gap-4 border-t xl:border-t-0 xl:border-l ${card}`}>
            {selected ? (
              <TopicPlotPanel plot={selected} onOpen={() => navigate(`/problems/${selected.problem.slug}`)} />
            ) : (
              <p className={`text-[14px] ${muted}`}>Select a building to see its details.</p>
            )}
          </aside>
        </main>
      )}
    </div>
  );
};
