// Districts built from the problem bank (Array, String, Hash Map...) and the user's saved buildings.
import React, { useEffect, useMemo, useState } from 'react';
import { apiEnabled, apiGet } from '../api';
import { useAuth } from '../context/AuthContext';
import { getCity, getMyCity } from '../lib/cityApi';
import { CatalogSummary, TIER_NAMES } from '../types/catalogTypes';

export interface TopicPlot {
  problem: CatalogSummary;
  tier: number; // 0 = not built yet
  updatedAt?: string;
}

export interface TopicDistrict {
  id: `topic:${string}`;
  name: string;
  plots: TopicPlot[];
  built: number;
  cx: number;
  cy: number;
}

// A made-up city so visitors can see what a filled one looks like. GitHub handles can't
// contain "_", so this can never collide with a real user.
export const SAMPLE_HANDLE = 'maya_codes';
const SAMPLE_BUILT: Record<string, number> = { Array: 8, String: 6, 'Hash Map': 5 };

const COLUMN_X = [160, 470, 780];
const HALF_W = 150;
const HALF_H = 85;
const HEIGHTS = [22, 32, 48, 64, 76];

// Without a handle: the signed-in user's city. With one: that builder's public city.
export function useTopicCity(handle?: string) {
  const { user } = useAuth();
  const [catalog, setCatalog] = useState<CatalogSummary[]>([]);
  const [saved, setSaved] = useState<Map<string, { tier: number; updatedAt: string }>>(new Map());
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(apiEnabled);
  const isSample = handle === SAMPLE_HANDLE;
  const [cityLoading, setCityLoading] = useState(Boolean(handle) && !isSample && apiEnabled);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!apiEnabled) return;
    let cancelled = false;
    apiGet<{ problems: CatalogSummary[] }>('/catalog')
      .then((res) => !cancelled && setCatalog(res.problems))
      .catch(() => !cancelled && setError(true))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    setSaved(new Map());
    setNotFound(false);
    if (!apiEnabled || (!handle && !user)) return;
    if (isSample) {
      setCityLoading(false);
      return;
    }
    let cancelled = false;
    setCityLoading(true);
    (handle ? getCity(encodeURIComponent(handle)) : getMyCity())
      .then(({ buildings }) => {
        if (cancelled) return;
        setSaved(new Map(buildings.map((b) => [b.problemId, { tier: b.bestTier, updatedAt: b.updatedAt }])));
      })
      .catch((e: Error) => {
        if (cancelled) return;
        if (handle && e.message.endsWith('404')) setNotFound(true);
        else setError(true);
      })
      .finally(() => !cancelled && setCityLoading(false));
    return () => {
      cancelled = true;
    };
  }, [handle, user?.id]);

  const districts = useMemo<TopicDistrict[]>(() => {
    // The API already returns problems in curriculum order, so topics keep that order.
    const byTopic = new Map<string, TopicPlot[]>();
    catalog.forEach((problem) => {
      const row = saved.get(problem.slug);
      const list = byTopic.get(problem.topic) ?? [];
      // Every real solve currently earns a Tower (3), so the example shows the same.
      const sampleTier = list.length < (SAMPLE_BUILT[problem.topic] ?? 0) ? 3 : 0;
      list.push({ problem, tier: isSample ? sampleTier : row?.tier ?? 0, updatedAt: row?.updatedAt });
      byTopic.set(problem.topic, list);
    });
    return [...byTopic].map(([name, plots], i) => ({
      id: `topic:${name}` as const,
      name,
      plots,
      built: plots.filter((p) => p.tier > 0).length,
      cx: COLUMN_X[i % 3],
      cy: 170 + Math.floor(i / 3) * 230,
    }));
  }, [catalog, saved, isSample]);

  // SVG height needed to fit every row of districts.
  const mapHeight = districts.length ? districts[districts.length - 1].cy + 125 : 300;

  return { districts, mapHeight, loading: loading || cityLoading, notFound, error };
}

const diamond = (x: number, y: number, w: number, h: number) =>
  `${x - w},${y} ${x},${y - h} ${x + w},${y} ${x},${y + h}`;

export const TopicDistrictsSvg: React.FC<{
  districts: TopicDistrict[];
  activeId: string | null;
  selectedSlug: string | null;
  onSelectDistrict: (id: TopicDistrict['id']) => void;
  onSelectPlot: (slug: string) => void;
}> = ({ districts, activeId, selectedSlug, onSelectDistrict, onSelectPlot }) => (
  <>
    {districts.map((d) => {
      const focused = activeId === d.id;
      const cols = Math.max(4, Math.ceil(d.plots.length / 3));
      const rows = Math.ceil(d.plots.length / cols);
      const placed = d.plots
        .map((plot, i) => {
          const u = ((i % cols) + 0.5) / cols;
          const v = (Math.floor(i / cols) + 0.5) / rows;
          return { plot, x: d.cx + (u - v) * HALF_W, y: d.cy - HALF_H + (u + v) * HALF_H };
        })
        .sort((a, b) => a.y - b.y); // draw back to front

      return (
        <g
          key={d.id}
          className={`transition-opacity duration-200 ${activeId && !focused ? 'opacity-45' : 'opacity-100'}`}
        >
          <g className="cursor-pointer" onClick={() => onSelectDistrict(d.id)}>
            <polygon
              points={diamond(d.cx, d.cy, HALF_W, HALF_H)}
              className={`fill-light-surface dark:fill-dark-surface ${
                focused
                  ? 'stroke-light-primary dark:stroke-dark-primary'
                  : 'stroke-light-outline dark:stroke-dark-outline'
              }`}
              strokeWidth={focused ? 2 : 1.5}
            />
            <text
              x={d.cx}
              y={d.cy + HALF_H + 20}
              textAnchor="middle"
              className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant font-label text-[12px]"
            >
              {d.name} · {d.built}/{d.plots.length}
            </text>
          </g>

          {placed.map(({ plot, x, y }) => {
            const { slug, buildsName } = plot.problem;
            const built = plot.tier > 0;
            const h = built ? HEIGHTS[plot.tier - 1] ?? HEIGHTS[2] : 0;
            const top = y - h;
            const label = built ? `${buildsName}, ${TIER_NAMES[plot.tier - 1]}` : `${buildsName}, empty plot`;
            return (
              <g
                key={slug}
                className="city-building cursor-pointer focus:outline-none"
                tabIndex={0}
                role="button"
                aria-label={label}
                onClick={() => onSelectPlot(slug)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectPlot(slug);
                  }
                }}
              >
                <title>{label}</title>
                {selectedSlug === slug && (
                  <polygon
                    points={diamond(x, y, 19, 11)}
                    className="fill-none stroke-light-accent dark:stroke-dark-accent"
                    strokeWidth="2"
                    strokeDasharray="4 2"
                  />
                )}
                {built ? (
                  <>
                    <polygon
                      points={`${x - 13},${y} ${x},${y + 7} ${x},${top + 7} ${x - 13},${top}`}
                      className="fill-light-primary dark:fill-dark-primary"
                    />
                    <polygon
                      points={`${x},${y + 7} ${x + 13},${y} ${x + 13},${top} ${x},${top + 7}`}
                      className="fill-light-accent dark:fill-dark-accent opacity-85"
                    />
                    <polygon
                      points={diamond(x, top, 13, 7)}
                      className={
                        plot.tier >= 4
                          ? 'fill-light-gold-line dark:fill-dark-gold-line'
                          : 'fill-light-primary-container dark:fill-dark-primary-container stroke-light-primary dark:stroke-dark-primary'
                      }
                    />
                    {Array.from({ length: Math.floor((h - 8) / 16) + 1 }, (_, i) => (
                      <rect key={i} x={x - 9} y={top + 9 + i * 16} width="4" height="5" className="fill-window-lit" />
                    ))}
                  </>
                ) : (
                  <polygon
                    points={diamond(x, y, 13, 7)}
                    className="fill-light-fog dark:fill-dark-fog stroke-light-grey-line dark:stroke-dark-grey-line"
                    strokeDasharray="3 2"
                  />
                )}
              </g>
            );
          })}
        </g>
      );
    })}
  </>
);

export const TopicPlotPanel: React.FC<{ plot: TopicPlot; onOpen: () => void }> = ({ plot, onOpen }) => {
  const { problem, tier, updatedAt } = plot;
  const rows = [
    ['Topic', problem.topic],
    ['Difficulty', problem.difficulty],
    ['Target', problem.expectedComplexity ?? 'Not set'],
    ['Built', updatedAt ? new Date(updatedAt).toLocaleDateString() : tier ? 'Example' : 'Not yet'],
  ];
  return (
    <>
      <div className="flex flex-col gap-1">
        <h2 className="text-[20px] font-semibold">{problem.buildsName}</h2>
        <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {problem.title} · {tier ? TIER_NAMES[tier - 1] : 'Empty plot'}
        </p>
      </div>
      <dl className="grid grid-cols-2 gap-2">
        {rows.map(([label, value]) => (
          <div
            key={label}
            className="p-3 rounded bg-light-background dark:bg-dark-background border border-light-outline-variant dark:border-dark-outline-variant"
          >
            <dt className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">{label}</dt>
            <dd className="text-[14px] font-medium">{value}</dd>
          </div>
        ))}
      </dl>
      <button
        type="button"
        onClick={onOpen}
        className="px-3 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[14px] font-medium hover:opacity-90"
      >
        {tier ? 'Open problem' : 'Solve to build'}
      </button>
    </>
  );
};