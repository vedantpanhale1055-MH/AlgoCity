import React, { useEffect, useMemo, useState } from 'react';
import { apiEnabled, apiGet } from '../api';
import { TopNav } from '../components/TopNav';
import { useAlgoCity } from '../context/AlgoCityContext';
import { PROBLEMS } from '../data/cityData';
import { Difficulty, DistrictId, Problem } from '../types/algocity';

type ProblemSummary = Pick<
  Problem,
  'slug' | 'title' | 'difficulty' | 'districtId' | 'districtName' | 'topicTag' | 'shortDesc' | 'buildsName' | 'targetTier'
>;

export const ProblemListPage: React.FC = () => {
  const { navigate, buildings } = useAlgoCity();
  const [districtFilter, setDistrictFilter] = useState<'all' | DistrictId>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | Difficulty>('all');
  const [showUnsolved, setShowUnsolved] = useState(true);
  const [showBuilt, setShowBuilt] = useState(true);
  const [problems, setProblems] = useState<ProblemSummary[]>(PROBLEMS);
  const [fromApi, setFromApi] = useState(false);

  // Load the catalog from the backend; keep built-in demo data if it is unreachable.
  useEffect(() => {
    if (!apiEnabled) return;
    let cancelled = false;
    apiGet<ProblemSummary[]>('/problems')
      .then((rows) => {
        if (!cancelled && rows.length > 0) {
          setProblems(rows);
          setFromApi(true);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const builtBySlug = useMemo(() => {
    const map = new Map<string, (typeof buildings)[number]>();
    buildings.forEach((b) => map.set(b.slug, b));
    return map;
  }, [buildings]);

  const filteredProblems = useMemo(() => {
    return problems.filter((p) => {
      if (districtFilter !== 'all' && p.districtId !== districtFilter) return false;
      if (difficultyFilter !== 'all' && p.difficulty !== difficultyFilter) return false;
      const isBuilt = builtBySlug.has(p.slug);
      if (!isBuilt && !showUnsolved) return false;
      if (isBuilt && !showBuilt) return false;
      return true;
    });
  }, [problems, districtFilter, difficultyFilter, showUnsolved, showBuilt, builtBySlug]);

  const recommended = useMemo(() => {
    return problems.find((p) => !builtBySlug.has(p.slug)) ?? problems[0];
  }, [problems, builtBySlug]);

  const districtOptions: { id: 'all' | DistrictId; label: string }[] = [
    { id: 'all', label: 'All districts' },
    { id: 'graph', label: 'Graph District' },
    { id: 'arrays', label: 'Arrays & Hashing' },
    { id: 'dp', label: 'DP & Memoization' },
    { id: 'greedy', label: 'Greedy & Intervals' },
  ];

  const resetFilters = () => {
    setDistrictFilter('all');
    setDifficultyFilter('all');
    setShowUnsolved(true);
    setShowBuilt(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-background dark:bg-dark-background text-light-on-background dark:text-dark-on-background">
      <TopNav active="problems" />

      <main className="flex-1 max-w-[1600px] w-full mx-auto px-4 xl:px-6 py-6 grid grid-cols-1 lg:grid-cols-[240px_1fr] xl:grid-cols-[240px_1fr_320px] gap-6 items-start">
        {/* Left: Filters */}
        <aside
          aria-label="Problem filters"
          className="rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-4 flex flex-col gap-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-semibold text-light-on-surface dark:text-dark-on-surface">
              Filters
            </h2>
            <button
              type="button"
              onClick={resetFilters}
              className="text-[12px] font-medium text-light-primary dark:text-dark-primary hover:underline"
            >
              Reset
            </button>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              District
            </span>
            <div className="flex flex-col gap-1">
              {districtOptions.map((opt) => {
                const active = districtFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setDistrictFilter(opt.id)}
                    className={`text-left px-3 py-1.5 rounded text-[14px] font-medium transition-colors ${
                      active
                        ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                        : 'text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-2 pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant">
            <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Difficulty
            </span>
            <div className="flex flex-wrap gap-1.5">
              {(['Easy', 'Medium', 'Hard'] as Difficulty[]).map((diff) => {
                const active = difficultyFilter === diff;
                return (
                  <button
                    key={diff}
                    type="button"
                    onClick={() => setDifficultyFilter(active ? 'all' : diff)}
                    className={`px-3 py-1 rounded border text-[12px] font-medium transition-colors ${
                      active
                        ? 'bg-light-primary-container dark:bg-dark-primary-container border-light-primary dark:border-dark-primary text-light-on-primary-container dark:text-dark-on-primary-container'
                        : 'bg-light-surface dark:bg-dark-surface border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface'
                    }`}
                  >
                    {diff}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-2 pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant">
            <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Status
            </span>
            <div className="flex flex-col gap-1.5">
              <label className="flex items-center gap-2 text-[14px] text-light-on-surface dark:text-dark-on-surface cursor-pointer">
                <input
                  type="checkbox"
                  checked={showUnsolved}
                  onChange={(e) => setShowUnsolved(e.target.checked)}
                  className="rounded border-light-outline text-light-primary focus:ring-light-accent"
                />
                <span>Unsolved plots</span>
              </label>
              <label className="flex items-center gap-2 text-[14px] text-light-on-surface dark:text-dark-on-surface cursor-pointer">
                <input
                  type="checkbox"
                  checked={showBuilt}
                  onChange={(e) => setShowBuilt(e.target.checked)}
                  className="rounded border-light-outline text-light-primary focus:ring-light-accent"
                />
                <span>Built (upgradable)</span>
              </label>
            </div>
          </div>
        </aside>

        {/* Main: Problem Cards Grid */}
        <section aria-label="Problem list" className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-[28px] leading-9 font-semibold text-light-on-surface dark:text-dark-on-surface">
                Choose what to build next
              </h1>
              <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Showing {filteredProblems.length} {filteredProblems.length === 1 ? 'problem' : 'problems'} · Graph &amp; DP districts highlighted{fromApi ? ' · live from API' : ''}
              </p>
            </div>
          </div>

          {filteredProblems.length === 0 ? (
            <div className="rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-8 text-center flex flex-col items-center gap-3">
              <p className="text-[16px] font-semibold">No plots match these filters</p>
              <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Reset filters to view all available algorithm buildings.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[14px] font-medium"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
              {filteredProblems.map((p) => {
                const built = builtBySlug.get(p.slug);
                const isLandmark = built?.tier === 'Landmark';
                return (
                  <article
                    key={p.slug}
                    className="h-full rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-4 hover:border-light-primary dark:hover:border-dark-primary transition-colors flex flex-col justify-between gap-3"
                  >
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-2 text-[12px] font-medium">
                        <span className="text-light-primary dark:text-dark-primary">
                          {p.districtName}
                        </span>
                        {built ? (
                          <span className="inline-flex items-center gap-1 text-light-on-surface dark:text-dark-on-surface">
                            <span
                              className={`material-symbols-outlined text-[16px] ${
                                isLandmark
                                  ? 'text-light-gold-line dark:text-dark-gold-line'
                                  : 'text-light-green-line dark:text-dark-green-line'
                              }`}
                              style={isLandmark ? { fontVariationSettings: "'FILL' 1" } : undefined}
                              aria-hidden="true"
                            >
                              {isLandmark ? 'workspace_premium' : 'domain'}
                            </span>
                            <span className="tabular-nums">
                              {built.tier} · {built.runtime}
                            </span>
                          </span>
                        ) : (
                          <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            {p.difficulty} · Unsolved
                          </span>
                        )}
                      </div>

                      <h2 className="text-[16px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                        {p.title}
                      </h2>
                      <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {p.shortDesc}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-2">
                      {built ? (
                        <span className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                          {built.complexity} · {built.runtime}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[12px] font-medium text-light-primary dark:text-dark-primary">
                          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                            domain_add
                          </span>
                          Builds: {p.buildsName}
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => navigate(`/problems/${p.slug}`)}
                        className={`px-3 py-1.5 rounded text-[12px] font-medium whitespace-nowrap ${
                          built
                            ? 'bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container'
                            : 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:opacity-90'
                        }`}
                      >
                        {built ? (isLandmark ? 'Review' : 'Upgrade') : 'Solve'}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Right: Recommended Next */}
        <aside
          aria-label="Recommended next"
          className="hidden xl:flex flex-col gap-4 rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-4"
        >
          <span className="text-[12px] font-medium text-light-primary dark:text-dark-primary tracking-wider">
            Recommended next
          </span>
          <div className="rounded-xl bg-light-background dark:bg-dark-background border border-light-outline-variant dark:border-dark-outline-variant p-4 flex items-center justify-center">
            <svg viewBox="0 0 180 120" className="w-40 h-auto" role="img" aria-label={`Ghost preview of ${recommended.buildsName}`}>
              <polygon
                points="30,85 90,55 150,85 90,115"
                className="fill-light-fog dark:fill-dark-fog opacity-60 stroke-light-grey-line dark:stroke-dark-grey-line"
                strokeWidth="1.5"
                strokeDasharray="4 3"
              />
              <polygon
                points="72,85 90,94 90,28 72,19"
                className="fill-light-surface dark:fill-dark-surface opacity-80 stroke-light-primary dark:stroke-dark-primary"
                strokeWidth="1.5"
                strokeDasharray="4 3"
              />
              <polygon
                points="90,94 108,85 108,19 90,28"
                className="fill-light-primary-container dark:fill-dark-primary-container opacity-70 stroke-light-primary dark:stroke-dark-primary"
                strokeWidth="1.5"
                strokeDasharray="4 3"
              />
            </svg>
          </div>
          <div className="flex flex-col gap-1">
            <h3 className="text-[16px] font-semibold text-light-on-surface dark:text-dark-on-surface">
              {recommended.title}
            </h3>
            <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Builds the <strong className="font-medium text-light-on-surface dark:text-dark-on-surface">{recommended.buildsName}</strong> in {recommended.districtName}.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate(`/problems/${recommended.slug}`)}
            className="w-full inline-flex items-center justify-center gap-1 px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[14px] font-medium hover:opacity-90"
          >
            Open problem
          </button>
        </aside>
      </main>
    </div>
  );
};