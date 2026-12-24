import React, { useState } from 'react';
import { TopNav } from '../components/TopNav';
import { TopicDistrict, TopicDistrictsSvg, TopicPlotPanel, useTopicCity } from '../components/TopicDistricts';
import { useAlgoCity } from '../context/AlgoCityContext';
import { useAuth } from '../context/AuthContext';
import { TIER_NAMES } from '../types/catalogTypes';

const card = 'bg-light-surface dark:bg-dark-surface border-light-outline-variant dark:border-dark-outline-variant';
const muted = 'text-light-on-surface-variant dark:text-dark-on-surface-variant';
const primaryButton =
  'px-4 py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[14px] font-medium hover:opacity-90';

export const MyCityPage: React.FC = () => {
  const { navigate, setShareOpen } = useAlgoCity();
  const { user, loading: authLoading, available, signIn } = useAuth();
  const { districts, mapHeight, loading, error } = useTopicCity();

  const [activeId, setActiveId] = useState<TopicDistrict['id'] | null>(null);
  const [slug, setSlug] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);

  const plots = districts.flatMap((d) => d.plots);
  const built = plots.filter((p) => p.tier > 0).length;
  const selected = plots.find((p) => p.problem.slug === slug);
  const next = plots.find((p) => p.tier === 0);

  const toggle = (id: TopicDistrict['id']) => setActiveId(activeId === id ? null : id);

  return (
    <div className="min-h-screen flex flex-col bg-light-background dark:bg-dark-background text-light-on-background dark:text-dark-on-background">
      <TopNav active="city" />

      <section aria-label="City summary" className={`border-b ${card}`}>
        <div className="max-w-[1600px] mx-auto px-4 xl:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-baseline gap-3">
            <h1 className="text-[20px] font-semibold">Your City</h1>
            {plots.length > 0 && user && (
              <span className={`text-[14px] tabular-nums ${muted}`}>
                {built} of {plots.length} buildings built
              </span>
            )}
          </div>
          {user && (
            <button type="button" onClick={() => setShareOpen(true)} className={primaryButton}>
              Share
            </button>
          )}
          {!user && !authLoading && available && (
            <button type="button" onClick={signIn} className={primaryButton}>
              Sign in to see your buildings
            </button>
          )}
        </div>
      </section>

      <main className="flex-1 max-w-[1600px] w-full mx-auto grid grid-cols-1 xl:grid-cols-[272px_1fr_368px]">
        <aside aria-label="Districts" className={`p-4 flex flex-col gap-3 border-b xl:border-b-0 xl:border-r ${card}`}>
          <h2 className="text-[16px] font-semibold">Districts</h2>
          {districts.map((d) => (
            <button
              key={d.id}
              type="button"
              aria-pressed={activeId === d.id}
              onClick={() => toggle(d.id)}
              className={`text-left p-3 rounded-xl border flex flex-col gap-1.5 ${
                activeId === d.id
                  ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container border-light-primary dark:border-dark-primary'
                  : 'bg-light-background dark:bg-dark-background border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary'
              }`}
            >
              <span className="flex items-center justify-between gap-2">
                <span className="text-[14px] font-medium">{d.name}</span>
                <span className="font-mono text-[12px] tabular-nums">
                  {d.built}/{d.plots.length}
                </span>
              </span>
              <span className="w-full h-1 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden">
                <span
                  className="block h-full rounded-full bg-light-primary dark:bg-dark-primary"
                  style={{ width: `${(d.built / d.plots.length) * 100}%` }}
                />
              </span>
            </button>
          ))}
          <p className={`text-[12px] pt-2 ${muted}`}>Tiers: {TIER_NAMES.join(' → ')}</p>
        </aside>

        <section
          aria-label="City map"
          className="relative min-h-[420px] xl:min-h-[640px] city-grid-bg overflow-hidden flex items-center justify-center p-4"
        >
          {error && (
            <p role="alert" className="absolute top-4 left-4 right-4 text-[14px] text-light-error dark:text-dark-error">
              Couldn’t load your city. Reload to try again.
            </p>
          )}
          {districts.length === 0 ? (
            !error && (
              <p className={`text-[14px] ${muted}`}>
                {loading ? 'Loading your city…' : 'No districts yet. Connect the problem bank to start building.'}
              </p>
            )
          ) : (
            <svg
              viewBox={`0 0 940 ${mapHeight}`}
              style={{ transform: `scale(${zoom})` }}
              className="w-full h-auto select-none transition-transform duration-150"
              role="group"
              aria-label="Isometric map of your districts and buildings"
            >
              <TopicDistrictsSvg
                districts={districts}
                activeId={activeId}
                selectedSlug={slug}
                onSelectDistrict={toggle}
                onSelectPlot={setSlug}
              />
            </svg>
          )}
          <div className={`absolute bottom-4 left-4 flex items-center gap-1 p-1 rounded-lg border ${card}`}>
            <button type="button" aria-label="Zoom out" className="w-8 h-8" onClick={() => setZoom((z) => Math.max(0.8, z - 0.1))}>
              −
            </button>
            <button type="button" aria-label="Reset zoom" className="px-2 h-8 font-mono text-[12px]" onClick={() => setZoom(1)}>
              {Math.round(zoom * 100)}%
            </button>
            <button type="button" aria-label="Zoom in" className="w-8 h-8" onClick={() => setZoom((z) => Math.min(1.4, z + 0.1))}>
              +
            </button>
          </div>
        </section>

        <aside aria-label="Building details" className={`p-4 flex flex-col gap-4 border-t xl:border-t-0 xl:border-l ${card}`}>
          {selected ? (
            <TopicPlotPanel plot={selected} onOpen={() => navigate(`/problems/${selected.problem.slug}`)} />
          ) : (
            <>
              <p className={`text-[14px] ${muted}`}>Select a building or an empty plot to see its details.</p>
              {next && (
                <button type="button" onClick={() => navigate(`/problems/${next.problem.slug}`)} className={primaryButton}>
                  Build {next.problem.buildsName}
                </button>
              )}
            </>
          )}
        </aside>
      </main>
    </div>
  );
};