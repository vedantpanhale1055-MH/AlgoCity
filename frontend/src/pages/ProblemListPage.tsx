import React, { useEffect, useMemo, useState } from 'react';
import { apiEnabled, apiGet } from '../api';
import { TopNav } from '../components/TopNav';
import { useAlgoCity } from '../context/AlgoCityContext';
import { useAuth } from '../context/AuthContext';
import { PROBLEMS } from '../data/cityData';
import { getMyCity } from '../lib/cityApi';
import { Difficulty, Problem } from '../types/algocity';
import { CatalogSummary, TIER_NAMES } from '../types/catalogTypes';

type ProblemSummary = Pick<
  Problem,
  'slug' | 'title' | 'difficulty' | 'districtId' | 'districtName' | 'topicTag' | 'shortDesc' | 'buildsName' | 'targetTier'
>;

// One row in the list, whether it comes from the problem bank or the built-in demo set.
interface ListItem {
  slug: string;
  title: string;
  difficulty: Difficulty;
  groupKey: string;
  groupLabel: string;
  shortDesc: string;
  buildsName: string;
  source: 'catalog' | 'legacy';
  complexity?: string | null;
}

const firstSentence = (text: string) => {
  const m = text.match(/^.*?[.!?](\s|$)/);
  return (m ? m[0] : text).trim();
};

export const ProblemListPage: React.FC = () => {
  const { navigate, buildings } = useAlgoCity();
  const { user } = useAuth();
  const [groupFilter, setGroupFilter] = useState<string>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | Difficulty>('all');
  const [showUnsolved, setShowUnsolved] = useState(true);
  const [showBuilt, setShowBuilt] = useState(true);
  const [legacy, setLegacy] = useState<ProblemSummary[]>(PROBLEMS);
  const [catalog, setCatalog] = useState<CatalogSummary[]>([]);
  const [saved, setSaved] = useState<Map<string, number>>(new Map());
  const [fromApi, setFromApi] = useState(false);

  // Problem bank (real problems judged on the server).
  useEffect(() => {
    if (!apiEnabled) return;
    let cancelled = false;
    apiGet<{ problems: CatalogSummary[] }>('/catalog')
      .then((res) => {
        if (!cancelled && res.problems.length > 0) {
          setCatalog(res.problems);
          setFromApi(true);
        }
      })
      .catch(() => {});
    apiGet<ProblemSummary[]>('/problems')
      .then((rows) => {
        if (!cancelled && rows.length > 0) setLegacy(rows);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  // Saved progress for the signed-in user (which problems are already built, and at what tier).
  useEffect(() => {
    if (!user) {
      setSaved(new Map());
      return;
    }
    let cancelled = false;
    getMyCity()
      .then(({ buildings: rows }) => {
        if (!cancelled) setSaved(new Map(rows.map((r) => [r.problemId, r.bestTier])));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  const builtBySlug = useMemo(() => {
    const map = new Map<string, (typeof buildings)[number]>();
    buildings.forEach((b) => map.set(b.slug, b));
    return map;
  }, [buildings]);

  const items: ListItem[] = useMemo(() => {
    const fromCatalog: ListItem[] = catalog.map((c) => ({
      slug: c.slug,
      title: c.title,
      difficulty: c.difficulty,
      groupKey: `topic:${c.topic}`,
      groupLabel: c.topic,
      shortDesc: firstSentence(c.statement),
      buildsName: c.buildsName,
      source: 'catalog',
      complexity: c.expectedComplexity,
    }));
    const fromLegacy: ListItem[] = legacy
      // The built-in demo problems are only a fallback for when the problem bank is unavailable.
      .filter(() => catalog.length === 0)
      .map((p) => ({
        slug: p.slug,
        title: p.title,
        difficulty: p.difficulty,
        groupKey: `legacy:${p.districtId}`,
        groupLabel: p.districtName,
        shortDesc: p.shortDesc,
        buildsName: p.buildsName,
        source: 'legacy',
      }));
    return [...fromCatalog, ...fromLegacy];
  }, [catalog, legacy]);

  // Sidebar groups: catalog topics under their category, then the demo districts.
  const sidebarGroups = useMemo(() => {
    const groups: { heading: string; options: { key: string; label: string }[] }[] = [];
    catalog.forEach((c) => {
      let g = groups.find((x) => x.heading === c.category);
      if (!g) {
        g = { heading: c.category, options: [] };
        groups.push(g);
      }
      if (!g.options.some((o) => o.key === `topic:${c.topic}`)) {
        g.options.push({ key: `topic:${c.topic}`, label: c.topic });
      }
    });
    const demo: { key: string; label: string }[] = [];
    items
      .filter((i) => i.source === 'legacy')
      .forEach((i) => {
        if (!demo.some((o) => o.key === i.groupKey)) demo.push({ key: i.groupKey, label: i.groupLabel });
      });
    if (demo.length > 0) groups.push({ heading: catalog.length > 0 ? 'Classic demo districts' : 'Districts', options: demo });
    return groups;
  }, [catalog, items]);

  const builtInfo = (item: ListItem): { tier: string; detail: string } | null => {
    if (item.source === 'legacy') {
      const b = builtBySlug.get(item.slug);
      return b ? { tier: b.tier, detail: `${b.complexity} · ${b.runtime}` } : null;
    }
    const rank = saved.get(item.slug);
    if (!rank) return null;
    return { tier: TIER_NAMES[rank - 1] ?? 'Tower', detail: item.complexity ?? '' };
  };

  const filtered = useMemo(() => {
    return items.filter((p) => {
      if (groupFilter !== 'all' && p.groupKey !== groupFilter) return false;
      if (difficultyFilter !== 'all' && p.difficulty !== difficultyFilter) return false;
      const isBuilt = p.source === 'legacy' ? builtBySlug.has(p.slug) : saved.has(p.slug);
      if (!isBuilt && !showUnsolved) return false;
      if (isBuilt && !showBuilt) return false;
      return true;
    });
  }, [items, groupFilter, difficultyFilter, showUnsolved, showBuilt, builtBySlug, saved]);

  const recommended = useMemo(() => {
    const isBuilt = (p: ListItem) => (p.source === 'legacy' ? builtBySlug.has(p.slug) : saved.has(p.slug));
    return items.find((p) => !isBuilt(p)) ?? items[0];
  }, [items, builtBySlug, saved]);

  const resetFilters = () => {
    setGroupFilter('all');
    setDifficultyFilter('all');
    setShowUnsolved(true);
    setShowBuilt(true);
  };

  const optionClass = (active: boolean) =>
    `text-left px-3 py-1.5 rounded text-[14px] font-medium transition-colors ${
      active
        ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
        : 'text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container'
    }`;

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
            <h2 className="text-[16px] font-semibold text-light-on-surface dark:text-dark-on-surface">Filters</h2>
            <button
              type="button"
              onClick={resetFilters}
              className="text-[12px] font-medium text-light-primary dark:text-dark-primary hover:underline"
            >
              Reset
            </button>
          </div>

          <div className="flex flex-col gap-3">
            <button type="button" onClick={() => setGroupFilter('all')} className={optionClass(groupFilter === 'all')}>
              All problems
            </button>
            {sidebarGroups.map((g) => (
              <div key={g.heading} className="flex flex-col gap-1">
                <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {g.heading}
                </span>
                {g.options.map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setGroupFilter(opt.key)}
                    className={optionClass(groupFilter === opt.key)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            ))}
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
          <div>
            <h1 className="text-[28px] leading-9 font-semibold text-light-on-surface dark:text-dark-on-surface">
              Choose what to build next
            </h1>
            <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Showing {filtered.length} {filtered.length === 1 ? 'problem' : 'problems'}
              {fromApi ? ' · live from API' : ''}
            </p>
          </div>

          {filtered.length === 0 ? (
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
              {filtered.map((p) => {
                const built = builtInfo(p);
                const isLandmark = built?.tier === 'Landmark';
                return (
                  <article
                    key={p.slug}
                    className="h-full rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-4 hover:border-light-primary dark:hover:border-dark-primary transition-colors flex flex-col justify-between gap-3"
                  >
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-2 text-[12px] font-medium">
                        <span className="text-light-primary dark:text-dark-primary">{p.groupLabel}</span>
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
                            <span className="tabular-nums">{built.tier}</span>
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
                          {built.detail}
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
        {recommended && (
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
                Builds the{' '}
                <strong className="font-medium text-light-on-surface dark:text-dark-on-surface">
                  {recommended.buildsName}
                </strong>{' '}
                in {recommended.groupLabel}.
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
        )}
      </main>
    </div>
  );
};