import React, { useMemo, useState } from 'react';
import { TopNav } from '../components/TopNav';
import { TopicDistrictsSvg, TopicPlotPanel, useTopicCity } from '../components/TopicDistricts';
import { useAlgoCity } from '../context/AlgoCityContext';
import { Building, ConnectionLine, DistrictId, GhostPlot } from '../types/algocity';

const IsometricBuildingSvg: React.FC<{
  b: Building;
  selected: boolean;
  dimmed: boolean;
  onSelect: () => void;
  onHover: (b: Building | null, e?: React.MouseEvent<SVGGElement>) => void;
}> = ({ b, selected, dimmed, onSelect, onHover }) => {
  const w = b.tier === 'Landmark' ? 25 : b.tier === 'Skyscraper' ? 24 : b.tier === 'House' ? 22 : 21;
  const x = b.cx;
  const y = b.cy;
  const h = b.height;
  const topY = y - h;

  const isHouse = b.tier === 'House';
  const isLandmark = b.tier === 'Landmark';
  const isSkyscraper = b.tier === 'Skyscraper';
  const isGreen = b.colorScheme === 'green';

  const leftFaceClass = isHouse
    ? 'fill-light-surface-container dark:fill-dark-surface-container stroke-light-outline dark:stroke-dark-outline'
    : isGreen
      ? 'fill-light-green-line dark:fill-dark-green-line'
      : 'fill-light-primary dark:fill-dark-primary';

  const rightFaceClass = isHouse
    ? 'fill-light-surface-container-high dark:fill-dark-surface-container-high stroke-light-outline dark:stroke-dark-outline'
    : isGreen
      ? 'fill-light-success dark:fill-dark-success opacity-80'
      : isSkyscraper
        ? 'fill-light-primary-container dark:fill-dark-primary-container stroke-light-primary dark:stroke-dark-primary'
        : 'fill-light-accent dark:fill-dark-accent opacity-85';

  return (
    <g
      className={`city-building cursor-pointer focus:outline-none transition-opacity duration-200 ${
        b.isNewlyBuilt ? 'building-spawn-anim' : ''
      } ${dimmed ? 'opacity-40' : 'opacity-100'}`}
      tabIndex={0}
      role="button"
      aria-label={`${b.name}, ${b.tier} tier, solved ${b.date}`}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect();
        }
      }}
      onMouseEnter={(e) => onHover(b, e)}
      onMouseLeave={() => onHover(null)}
    >
      {/* Selection Halo */}
      {selected && (
        <polygon
          points={`${x - w - 6},${y} ${x},${y - 14} ${x + w + 6},${y} ${x},${y + 14}`}
          className="fill-none stroke-light-accent dark:stroke-dark-accent"
          strokeWidth="2.5"
          strokeDasharray="4 2"
        />
      )}

      {/* Base */}
      <polygon
        points={`${x - w},${y} ${x},${y - 12} ${x + w},${y} ${x},${y + 12}`}
        className="fill-light-surface-container-high dark:fill-dark-surface-container-high stroke-light-outline dark:stroke-dark-outline"
        strokeWidth="1"
      />

      {/* Left & Right Faces */}
      <polygon
        points={`${x - w},${y} ${x},${y + 12} ${x},${topY + 12} ${x - w},${topY}`}
        className={leftFaceClass}
        strokeWidth={isHouse ? 1 : 0}
      />
      <polygon
        points={`${x},${y + 12} ${x + w},${y} ${x + w},${topY} ${x},${topY + 12}`}
        className={rightFaceClass}
        strokeWidth={isHouse || isSkyscraper ? 1 : 0}
      />

      {/* Roof */}
      {isHouse ? (
        <polygon
          points={`${x - w - 3},${topY} ${x},${topY - 17} ${x + w + 3},${topY} ${x},${topY + 11}`}
          className="fill-light-warning dark:fill-dark-warning opacity-85"
        />
      ) : isLandmark || isSkyscraper ? (
        <polygon
          points={`${x - w},${topY} ${x},${topY - 13} ${x + w},${topY} ${x},${topY + 12}`}
          className="fill-light-gold-line dark:fill-dark-gold-line"
        />
      ) : (
        <polygon
          points={`${x - w},${topY} ${x},${topY - 10} ${x + w},${topY} ${x},${topY + 10}`}
          className={
            isGreen
              ? 'fill-light-surface dark:fill-dark-surface stroke-light-green-line dark:stroke-dark-green-line'
              : 'fill-light-primary-container dark:fill-dark-primary-container stroke-light-primary dark:stroke-dark-primary'
          }
          strokeWidth="1.2"
        />
      )}

      {/* Landmark Gold Spire */}
      {isLandmark && (
        <g className="landmark-crown">
          <polygon
            points={`${x - 8},${topY - 7} ${x},${topY - 40} ${x + 8},${topY - 7}`}
            className="fill-light-gold-line dark:fill-dark-gold-line"
          />
          <circle cx={x} cy={topY - 46} r="4" className="fill-window-lit" filter="url(#glow-window)" />
        </g>
      )}

      {/* Windows */}
      {isHouse ? (
        <>
          <rect x={x - 15} y={topY + 17} width="6" height="6" rx="1" className="fill-window-lit" />
          <rect x={x + 7} y={topY + 17} width="6" height="6" rx="1" className="fill-window-lit" />
        </>
      ) : isSkyscraper ? (
        <>
          {[20, 38, 56].map((offset) => (
            <React.Fragment key={offset}>
              <rect x={x - 17} y={topY + offset} width="5" height="7" rx="1" className="fill-window-lit" />
              <rect x={x - 9} y={topY + offset} width="5" height="7" rx="1" className="fill-window-lit" />
            </React.Fragment>
          ))}
        </>
      ) : (
        <>
          <rect
            x={x - 14}
            y={topY + 20}
            width="6"
            height="8"
            rx="1"
            className="fill-window-lit"
            filter={selected ? 'url(#glow-window)' : undefined}
          />
          <rect x={x - 14} y={topY + 40} width="6" height="8" rx="1" className="fill-window-lit" />
          {h > 100 && <rect x={x - 14} y={topY + 60} width="6" height="8" rx="1" className="fill-window-lit" />}
          <rect x={x + 7} y={topY + 20} width="6" height="8" rx="1" className="fill-window-lit" />
          {h > 95 && <rect x={x + 7} y={topY + 40} width="6" height="8" rx="1" className="fill-window-lit" />}
        </>
      )}

      <text
        x={x}
        y={y + 28}
        textAnchor="middle"
        className={`font-label text-[11px] ${
          selected
            ? 'fill-light-on-surface dark:fill-dark-on-surface font-semibold'
            : 'fill-light-on-surface-variant dark:fill-dark-on-surface-variant font-medium'
        }`}
      >
        {b.name}
      </text>
    </g>
  );
};

export const MyCityPage: React.FC = () => {
  const {
    navigate,
    districts,
    buildings,
    ghosts,
    lines,
    streakDays,
    totalBuildingsCount,
    upgradesCount,
    selectedBuildingId,
    setSelectedBuildingId,
    activeDistrictId,
    setActiveDistrictId,
    toggleBuildingVisibility,
    setShareOpen,
    setReplayOpen,
  } = useAlgoCity();

  const topicCity = useTopicCity();
  const [topicSlug, setTopicSlug] = useState<string | null>(null);
  const topicPlot = topicCity.districts.flatMap((d) => d.plots).find((p) => p.problem.slug === topicSlug);

  const [zoom, setZoom] = useState(1);
  const [hoveredBuilding, setHoveredBuilding] = useState<{ b: Building; x: number; y: number } | null>(null);
  const [activeLine, setActiveLine] = useState<ConnectionLine | null>(null);
  const [activeGhost, setActiveGhost] = useState<GhostPlot | null>(null);
  const [codeViewMode, setCodeViewMode] = useState<'after' | 'before'>('after');
  const [copiedCode, setCopiedCode] = useState(false);
  const [mobileDistrictsOpen, setMobileDistrictsOpen] = useState(false);

  const selectedBuilding = useMemo(
    () => buildings.find((b) => b.id === selectedBuildingId) ?? buildings[0],
    [buildings, selectedBuildingId]
  );

  const graphDistrict = districts.find((d) => d.id === 'graph');
  const graphRemaining = graphDistrict ? graphDistrict.totalPlots - graphDistrict.solvedCount : 3;

  const handleSelectBuilding = (id: string) => {
    setTopicSlug(null);
    setSelectedBuildingId(id);
    setCodeViewMode('after');
    setActiveLine(null);
  };

  const handleHoverBuilding = (b: Building | null, e?: React.MouseEvent<SVGGElement>) => {
    if (!b || !e) {
      setHoveredBuilding(null);
      return;
    }
    const viewport = document.getElementById('canvas-viewport');
    if (!viewport) return;
    const parentRect = viewport.getBoundingClientRect();
    const rect = e.currentTarget.getBoundingClientRect();
    setHoveredBuilding({
      b,
      x: Math.max(16, Math.min(parentRect.width - 260, rect.left - parentRect.left)),
      y: Math.max(16, rect.top - parentRect.top - 56),
    });
  };

  const handleCopyCode = () => {
    const codeText = codeViewMode === 'after' ? selectedBuilding.codeAfter : selectedBuilding.codeBefore;
    navigator.clipboard?.writeText(codeText).catch(() => {});
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1500);
  };

  const renderDistrictRailContent = () => (
    <>
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-[16px] font-semibold text-light-on-surface dark:text-dark-on-surface">
            Districts
          </h2>
          <button
            type="button"
            onClick={() => setActiveDistrictId(null)}
            className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary tabular-nums"
          >
            {activeDistrictId ? 'Show all' : `${topicCity.districts.length + districts.length} areas`}
          </button>
        </div>

        <div className="flex flex-col gap-2" role="list">
          {topicCity.error && (
            <p className="text-[12px] text-light-error dark:text-dark-error">
              Couldn’t load your saved buildings. Reload to try again.
            </p>
          )}
          {topicCity.districts.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => {
                setActiveDistrictId(activeDistrictId === d.id ? null : d.id);
                setMobileDistrictsOpen(false);
              }}
              className={`text-left p-3 rounded-xl border transition-colors flex flex-col gap-1.5 ${
                activeDistrictId === d.id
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
          {topicCity.districts.length > 0 && (
            <p className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant pt-2">
              Demo districts
            </p>
          )}
          {districts.map((d) => {
            const isSelected = activeDistrictId === d.id;
            const pct = Math.round((d.solvedCount / d.totalPlots) * 100);
            const barColor =
              d.progressColor === 'gold'
                ? 'bg-light-gold-line dark:bg-dark-gold-line'
                : d.progressColor === 'green'
                  ? 'bg-light-green-line dark:bg-dark-green-line'
                  : 'bg-light-primary dark:bg-dark-primary';

            return (
              <button
                key={d.id}
                type="button"
                onClick={() => {
                  setActiveDistrictId(isSelected ? null : d.id);
                  setMobileDistrictsOpen(false);
                }}
                className={`text-left p-3 rounded-xl border transition-colors flex flex-col gap-1.5 ${
                  d.isFogged
                    ? 'bg-light-surface dark:bg-dark-surface border-dashed border-light-outline dark:border-dark-outline hover:border-light-primary dark:hover:border-dark-primary'
                    : isSelected
                      ? 'bg-light-primary-container dark:bg-dark-primary-container border-light-primary dark:border-dark-primary'
                      : 'bg-light-background dark:bg-dark-background border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-[14px] font-medium ${
                      isSelected && !d.isFogged
                        ? 'text-light-on-primary-container dark:text-dark-on-primary-container'
                        : d.isFogged
                          ? 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                          : 'text-light-on-surface dark:text-dark-on-surface'
                    }`}
                  >
                    {d.name}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 font-mono text-[12px] tabular-nums ${
                      isSelected && !d.isFogged
                        ? 'text-light-on-primary-container dark:text-dark-on-primary-container'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                  >
                    {d.solvedCount === d.totalPlots && (
                      <span
                        className="material-symbols-outlined text-[14px] text-light-gold-line dark:text-dark-gold-line"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                        aria-hidden="true"
                      >
                        star
                      </span>
                    )}
                    {d.solvedCount}/{d.totalPlots}
                  </span>
                </div>

                {!d.isFogged && (
                  <div className="w-full h-1 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden">
                    <div className={`h-full rounded-full ${barColor}`} style={{ width: `${pct}%` }} />
                  </div>
                )}

                <span
                  className={`text-[12px] font-medium ${
                    isSelected && !d.isFogged
                      ? 'text-light-on-primary-container dark:text-dark-on-primary-container'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                  }`}
                >
                  {d.subtitle}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Map Legend */}
      <div className="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3">
        <h3 className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant tracking-wider">
          Map legend
        </h3>
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <span className="w-6 h-0.5 bg-light-grey-line dark:bg-dark-grey-line inline-block" />
            <span className="text-[14px] text-light-on-surface dark:text-dark-on-surface">
              Concept link
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-6 h-0.5 bg-light-green-line dark:bg-dark-green-line inline-block" />
            <span className="material-symbols-outlined text-[14px] text-light-green-line dark:text-dark-green-line" aria-hidden="true">
              arrow_upward
            </span>
            <span className="text-[14px] text-light-on-surface dark:text-dark-on-surface">
              Complexity upgrade
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-6 h-0.5 bg-light-gold-line dark:bg-dark-gold-line inline-block" />
            <span
              className="material-symbols-outlined text-[14px] text-light-gold-line dark:text-dark-gold-line"
              style={{ fontVariationSettings: "'FILL' 1" }}
              aria-hidden="true"
            >
              star
            </span>
            <span className="text-[14px] text-light-on-surface dark:text-dark-on-surface">
              Optimal path
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-6 border-b-2 border-dotted border-light-grey-line dark:border-dark-grey-line inline-block" />
            <span className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Ghost plot (unsolved)
            </span>
          </div>
        </div>
        <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant pt-1">
          Tiers: Hut → House → Tower → Skyscraper → Landmark
        </p>
      </div>
    </>
  );

  const activeDistrictName =
    [...topicCity.districts, ...districts].find((d) => d.id === activeDistrictId)?.name ?? 'All Districts';

  return (
    <div className="min-h-screen flex flex-col bg-light-background dark:bg-dark-background text-light-on-background dark:text-dark-on-background">
      <TopNav active="city" />

      {/* City Header Bar */}
      <section
        aria-label="City summary"
        className="bg-light-surface dark:bg-dark-surface border-b border-light-outline-variant dark:border-dark-outline-variant"
      >
        <div className="max-w-[1600px] mx-auto px-4 xl:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <h1 className="text-[20px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                Your City
              </h1>
              <span className="hidden sm:inline-flex items-center gap-1.5 text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <span aria-hidden="true">·</span>
                <span>Active today</span>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => navigate('/problems')}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant text-[12px] font-medium hover:border-light-primary whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[16px] text-light-primary dark:text-dark-primary" aria-hidden="true">
                  apartment
                </span>
                <span className="font-mono tabular-nums">{totalBuildingsCount}</span>
                <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">Buildings</span>
              </button>

              <button
                type="button"
                onClick={() => navigate('/badges')}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant text-[12px] font-medium hover:border-light-green-line whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[16px] text-light-green-line dark:text-dark-green-line" aria-hidden="true">
                  trending_up
                </span>
                <span className="font-mono tabular-nums">{upgradesCount}</span>
                <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">Upgrades</span>
              </button>

              <button
                type="button"
                onClick={() => navigate('/daily')}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant text-[12px] font-medium hover:border-light-gold-line whitespace-nowrap"
              >
                <span
                  className="material-symbols-outlined text-[16px] text-light-gold-line dark:text-dark-gold-line"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                  aria-hidden="true"
                >
                  local_fire_department
                </span>
                <span className="font-mono tabular-nums">{streakDays}d</span>
                <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">Streak</span>
              </button>

              {graphRemaining > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveDistrictId('graph');
                    if (ghosts[0]) setActiveGhost(ghosts[0]);
                  }}
                  className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1 rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container text-[12px] font-medium hover:opacity-90 whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    explore
                  </span>
                  <span>{graphRemaining} empty plots left in Graph District</span>
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setMobileDistrictsOpen(true)}
              className="xl:hidden inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline text-[14px] font-medium"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                map
              </span>
              <span>Districts</span>
            </button>

            <button
              type="button"
              onClick={() => setReplayOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline text-[14px] font-medium hover:bg-light-surface-container dark:hover:bg-dark-surface-container whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px] text-light-primary dark:text-dark-primary" aria-hidden="true">
                play_arrow
              </span>
              <span>Replay</span>
            </button>

            <button
              type="button"
              onClick={() => setShareOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[14px] font-medium hover:opacity-90 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                ios_share
              </span>
              <span>Share</span>
            </button>
          </div>
        </div>
      </section>

      {/* Mobile Districts Drawer */}
      {mobileDistrictsOpen && (
        <div className="fixed inset-0 z-40 xl:hidden flex">
          <div
            className="fixed inset-0 bg-dark-background/60"
            onClick={() => setMobileDistrictsOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full overflow-y-auto bg-light-surface dark:bg-dark-surface p-4 flex flex-col justify-between gap-6 border-r border-light-outline dark:border-dark-outline">
            <div className="flex items-center justify-between">
              <span className="text-[16px] font-semibold">District Map</span>
              <button
                type="button"
                onClick={() => setMobileDistrictsOpen(false)}
                aria-label="Close districts drawer"
                className="p-1 text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            {renderDistrictRailContent()}
          </aside>
        </div>
      )}

      {/* Main 3-Column City Workspace */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto grid grid-cols-1 xl:grid-cols-[272px_1fr_368px] relative">
        {/* Left Rail */}
        <aside
          aria-label="Districts and legend"
          className="hidden xl:flex flex-col justify-between gap-6 p-4 bg-light-surface dark:bg-dark-surface border-r border-light-outline-variant dark:border-dark-outline-variant"
        >
          {renderDistrictRailContent()}
        </aside>

        {/* Center Isometric City Canvas */}
        <section
          aria-label="Interactive city map"
          className="relative min-h-[540px] xl:min-h-[740px] bg-light-background dark:bg-dark-background city-grid-bg overflow-hidden flex flex-col"
        >
          {/* Canvas Top-Left Hint Banner */}
          <div className="absolute top-4 left-4 z-10 flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant shadow-sm">
              <span className="text-[12px] font-medium text-light-on-surface dark:text-dark-on-surface">
                {activeDistrictName} · Click any building or line
              </span>
            </div>
          </div>

          {/* Hover Tooltip */}
          {hoveredBuilding && (
            <div
              role="tooltip"
              style={{ left: hoveredBuilding.x, top: hoveredBuilding.y }}
              className="pointer-events-none absolute z-20 px-3 py-2 rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline shadow-md max-w-xs"
            >
              <p className="text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                {hoveredBuilding.b.name}
              </p>
              <p className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {hoveredBuilding.b.problemTitle} · {hoveredBuilding.b.runtime} · {hoveredBuilding.b.date}
              </p>
            </div>
          )}

          {/* Line Click Popover */}
          {activeLine && (
            <div
              role="dialog"
              aria-label="Connection details"
              className="absolute z-20 top-8 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-sm rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline p-4 shadow-lg"
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <span className="inline-flex items-center gap-1 text-[12px] font-medium text-light-success dark:text-dark-success">
                  {activeLine.badge}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveLine(null)}
                  aria-label="Close connection popover"
                  className="text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    close
                  </span>
                </button>
              </div>
              <h3 className="text-[16px] font-semibold text-light-on-surface dark:text-dark-on-surface mb-1">
                {activeLine.title}
              </h3>
              <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {activeLine.desc}
              </p>
            </div>
          )}

          {/* Isometric SVG Canvas */}
          <div id="canvas-viewport" className="flex-1 flex items-center justify-center p-4">
            <svg
              viewBox={`0 0 940 ${topicCity.mapHeight}`}
              style={{ transform: `scale(${zoom})` }}
              className="w-full h-auto max-w-[920px] select-none transition-transform duration-150 ease-out"
              role="img"
              aria-label="Isometric map of your AlgoCity districts and buildings"
            >
              <defs>
                <filter id="glow-window" x="-30%" y="-30%" width="160%" height="160%">
                  <feGaussianBlur stdDeviation="3" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* District Platforms */}
              {districts.map((d) => {
                const isFocused = activeDistrictId === d.id;
                const dimmed = activeDistrictId !== null && !isFocused;
                return (
                  <g
                    key={d.id}
                    className={`cursor-pointer transition-opacity duration-200 ${
                      d.isFogged ? 'opacity-75' : dimmed ? 'opacity-45' : 'opacity-100'
                    }`}
                    onClick={() => {
                      if (d.id === 'greedy' && d.isFogged) {
                        navigate('/problems/merge-intervals');
                      } else {
                        setActiveDistrictId(isFocused ? null : d.id);
                      }
                    }}
                  >
                    <polygon
                      points={d.platformPoints}
                      className={
                        d.isFogged
                          ? 'fill-light-fog dark:fill-dark-fog stroke-light-outline dark:stroke-dark-outline'
                          : isFocused
                            ? 'fill-light-surface dark:fill-dark-surface stroke-light-primary dark:stroke-dark-primary'
                            : 'fill-light-surface dark:fill-dark-surface stroke-light-outline dark:stroke-dark-outline'
                      }
                      strokeWidth={isFocused ? 2 : 1.5}
                      strokeDasharray={d.isFogged ? '4 4' : undefined}
                    />
                    <text
                      x={d.labelX}
                      y={d.labelY}
                      className={`font-label text-[12px] ${
                        isFocused
                          ? 'fill-light-primary dark:fill-dark-primary font-medium'
                          : 'fill-light-on-surface-variant dark:fill-dark-on-surface-variant'
                      }`}
                    >
                      {d.isFogged ? 'Greedy (Fog)' : d.name}
                    </text>
                  </g>
                );
              })}

              <TopicDistrictsSvg
                districts={topicCity.districts}
                activeId={activeDistrictId}
                selectedSlug={topicSlug}
                onSelectDistrict={(id) => setActiveDistrictId(activeDistrictId === id ? null : id)}
                onSelectPlot={(slug) => {
                  setTopicSlug(slug);
                  setActiveLine(null);
                  setActiveGhost(null);
                }}
              />

              {/* Connection Lines */}
              {lines.map((line) => (
                <g
                  key={line.id}
                  className="cursor-pointer"
                  onClick={() => {
                    setActiveLine(line);
                    setActiveGhost(null);
                  }}
                >
                  <path
                    d={`M ${line.x1},${line.y1} L ${line.x2},${line.y2}`}
                    className={
                      line.kind === 'optimal'
                        ? 'stroke-light-gold-line dark:stroke-dark-gold-line'
                        : line.kind === 'upgrade'
                          ? 'stroke-light-green-line dark:stroke-dark-green-line'
                          : 'stroke-light-grey-line dark:stroke-dark-grey-line'
                    }
                    strokeWidth={line.kind === 'optimal' ? 3.5 : line.kind === 'upgrade' ? 3 : 2.5}
                    fill="none"
                  />
                  {line.kind === 'optimal' && (
                    <path
                      d={`M ${line.x1},${line.y1} L ${line.x2},${line.y2}`}
                      className="stroke-window-lit line-pulse"
                      strokeWidth="2"
                      fill="none"
                    />
                  )}
                  <path
                    d={`M ${line.x1},${line.y1} L ${line.x2},${line.y2}`}
                    stroke="transparent"
                    strokeWidth="16"
                    fill="none"
                  />
                  {line.label && line.labelX !== undefined && line.labelY !== undefined && (
                    <g>
                      <rect
                        x={line.labelX}
                        y={line.labelY}
                        width={line.label.length > 10 ? 112 : 88}
                        height="20"
                        rx="6"
                        className={`fill-light-surface dark:fill-dark-surface ${
                          line.kind === 'optimal'
                            ? 'stroke-light-gold-line dark:stroke-dark-gold-line'
                            : 'stroke-light-green-line dark:stroke-dark-green-line'
                        }`}
                        strokeWidth="1"
                      />
                      <text
                        x={line.labelX + 8}
                        y={line.labelY + 14}
                        className="fill-light-on-surface dark:fill-dark-on-surface font-mono text-[10px]"
                      >
                        {line.label}
                      </text>
                    </g>
                  )}
                </g>
              ))}

              {/* Ghost Dotted Lines */}
              {ghosts.map(
                (g) =>
                  g.connectsFrom && (
                    <path
                      key={`line-${g.id}`}
                      d={`M ${g.connectsFrom.x},${g.connectsFrom.y} L ${g.cx},${g.cy}`}
                      className="stroke-light-grey-line dark:stroke-dark-grey-line"
                      strokeWidth="2"
                      strokeDasharray="4 4"
                      fill="none"
                    />
                  )
              )}

              {/* Built Buildings */}
              {buildings.map((b) => (
                <IsometricBuildingSvg
                  key={b.id}
                  b={b}
                  selected={!topicPlot && selectedBuilding.id === b.id}
                  dimmed={activeDistrictId !== null && b.districtId !== activeDistrictId}
                  onSelect={() => handleSelectBuilding(b.id)}
                  onHover={handleHoverBuilding}
                />
              ))}

              {/* Ghost Plots */}
              {ghosts.map((g) => (
                <g
                  key={g.id}
                  className="cursor-pointer focus:outline-none"
                  tabIndex={0}
                  role="button"
                  aria-label={`${g.title} ghost plot, click to preview`}
                  onClick={() => {
                    setActiveGhost(g);
                    setActiveLine(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveGhost(g);
                    }
                  }}
                >
                  <polygon
                    points={`${g.cx - 19},${g.cy} ${g.cx},${g.cy - 10} ${g.cx + 19},${g.cy} ${g.cx},${g.cy + 10}`}
                    className="fill-light-fog dark:fill-dark-fog opacity-60 stroke-light-grey-line dark:stroke-dark-grey-line"
                    strokeWidth="1.5"
                    strokeDasharray="4 3"
                  />
                  <polygon
                    points={`${g.cx - 19},${g.cy} ${g.cx},${g.cy + 10} ${g.cx},${g.cy - 50} ${g.cx - 19},${g.cy - 60}`}
                    className="fill-light-fog dark:fill-dark-fog opacity-40 stroke-light-grey-line dark:stroke-dark-grey-line"
                    strokeWidth="1.5"
                    strokeDasharray="4 3"
                  />
                  <polygon
                    points={`${g.cx},${g.cy + 10} ${g.cx + 19},${g.cy} ${g.cx + 19},${g.cy - 60} ${g.cx},${g.cy - 50}`}
                    className="fill-light-fog dark:fill-dark-fog opacity-30 stroke-light-grey-line dark:stroke-dark-grey-line"
                    strokeWidth="1.5"
                    strokeDasharray="4 3"
                  />
                  <text
                    x={g.cx}
                    y={g.cy + 25}
                    textAnchor="middle"
                    className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant font-label text-[11px]"
                  >
                    {g.title} (Ghost)
                  </text>
                </g>
              ))}
            </svg>
          </div>

          {/* Ghost Preview Card */}
          {activeGhost && (
            <div className="absolute bottom-16 left-4 z-20 w-[calc(100%-2rem)] max-w-xs">
              <article className="rounded-xl bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline p-4 shadow-lg flex flex-col gap-2">
                <header className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-[16px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                      {activeGhost.title}
                    </h3>
                    <p className="text-[12px] font-medium text-light-primary dark:text-dark-primary">
                      {activeGhost.buildsName}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveGhost(null)}
                    aria-label="Close ghost preview"
                    className="text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      close
                    </span>
                  </button>
                </header>
                <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {activeGhost.desc}
                </p>
                <footer className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => navigate(`/problems/${activeGhost.slug}`)}
                    className="inline-flex items-center justify-center px-3 py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[14px] font-medium hover:opacity-90"
                  >
                    Open problem
                  </button>
                </footer>
              </article>
            </div>
          )}

          {/* Canvas Bottom-Left Zoom Controls */}
          <div className="absolute bottom-4 left-4 z-10 flex items-center gap-1 p-1 rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant shadow-sm">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.4, +(z + 0.1).toFixed(2)))}
              aria-label="Zoom in"
              className="w-8 h-8 inline-flex items-center justify-center rounded hover:bg-light-surface-container dark:hover:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                add
              </span>
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.8, +(z - 0.1).toFixed(2)))}
              aria-label="Zoom out"
              className="w-8 h-8 inline-flex items-center justify-center rounded hover:bg-light-surface-container dark:hover:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                remove
              </span>
            </button>
            <button
              type="button"
              onClick={() => setZoom(1)}
              aria-label="Reset zoom"
              className="px-2 h-8 inline-flex items-center justify-center rounded hover:bg-light-surface-container dark:hover:bg-dark-surface-container font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums"
            >
              {Math.round(zoom * 100)}%
            </button>
          </div>

          {/* Canvas Bottom-Right Minimap */}
          <div
            aria-label="City minimap"
            className="hidden sm:flex flex-col gap-1 absolute bottom-4 right-4 z-10 w-36 p-2 rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Minimap
              </span>
            </div>
            <div className="relative h-16 rounded-sm bg-light-background dark:bg-dark-background border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden">
              <button
                type="button"
                aria-label="Focus Arrays district"
                onClick={() => setActiveDistrictId('arrays')}
                className="absolute top-2 left-3 w-3 h-3 rounded-sm bg-light-gold-line dark:bg-dark-gold-line"
              />
              <button
                type="button"
                aria-label="Focus Graph district"
                onClick={() => setActiveDistrictId('graph')}
                className="absolute top-5 left-10 w-10 h-6 rounded-sm border border-light-primary dark:border-dark-primary bg-light-primary-container dark:bg-dark-primary-container opacity-75"
              />
              <button
                type="button"
                aria-label="Focus DP district"
                onClick={() => setActiveDistrictId('dp')}
                className="absolute top-2 right-5 w-4 h-4 rounded-sm bg-light-green-line dark:bg-dark-green-line opacity-80"
              />
              <button
                type="button"
                aria-label="Focus Greedy district"
                onClick={() => setActiveDistrictId('greedy')}
                className="absolute bottom-2 right-2 w-4 h-4 rounded-sm bg-light-fog dark:bg-dark-fog"
              />
            </div>
          </div>
        </section>

        {/* Right Rail: P6 Building Detail Panel */}
        <aside
          aria-label="Building detail panel"
          className="bg-light-surface dark:bg-dark-surface border-t xl:border-t-0 xl:border-l border-light-outline-variant dark:border-dark-outline-variant p-4 flex flex-col gap-4"
        >
          {topicPlot ? (
            <TopicPlotPanel plot={topicPlot} onOpen={() => navigate(`/problems/${topicPlot.problem.slug}`)} />
          ) : (
            <>
          {/* Building Header */}
          <div className="flex items-start justify-between gap-2">
            <div className="flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-[20px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                  {selectedBuilding.name}
                </h2>
                <span className="inline-flex items-center gap-1 text-[12px] font-medium text-light-primary dark:text-dark-primary">
                  <span aria-hidden="true">·</span>
                  <span>{selectedBuilding.tier}</span>
                </span>
              </div>
              <button
                type="button"
                onClick={() => navigate(`/problems/${selectedBuilding.slug}`)}
                className="inline-flex items-center gap-1 text-[14px] text-light-primary dark:text-dark-primary hover:underline text-left"
              >
                <span>{selectedBuilding.problemTitle}</span>
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  open_in_new
                </span>
              </button>
            </div>
          </div>

          {/* Metrics Grid */}
          <div className="grid grid-cols-2 gap-2">
            <div className="p-3 rounded bg-light-background dark:bg-dark-background border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-0.5">
              <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Runtime
              </span>
              <span className="font-mono text-[14px] font-medium text-light-on-surface dark:text-dark-on-surface tabular-nums">
                {selectedBuilding.runtime}
              </span>
            </div>
            <div className="p-3 rounded bg-light-background dark:bg-dark-background border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-0.5">
              <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Memory
              </span>
              <span className="font-mono text-[14px] font-medium text-light-on-surface dark:text-dark-on-surface tabular-nums">
                {selectedBuilding.memory}
              </span>
            </div>
            <div className="p-3 rounded bg-light-background dark:bg-dark-background border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-0.5">
              <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Complexity
              </span>
              <span className="font-mono text-[14px] font-medium text-light-on-surface dark:text-dark-on-surface tabular-nums">
                {selectedBuilding.complexity}
              </span>
            </div>
            <div className="p-3 rounded bg-light-background dark:bg-dark-background border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-0.5">
              <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Solved
              </span>
              <span className="font-mono text-[14px] font-medium text-light-on-surface dark:text-dark-on-surface tabular-nums">
                {selectedBuilding.date}
              </span>
            </div>
          </div>

          {/* Optimization Story Card */}
          <article className="rounded-xl bg-light-background dark:bg-dark-background text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant p-3 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 text-[12px] font-medium text-light-success dark:text-dark-success">
                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                  trending_up
                </span>
                Optimization story
              </span>
              <div className="inline-flex rounded bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-0.5 gap-0.5">
                <button
                  type="button"
                  onClick={() => setCodeViewMode('after')}
                  className={`px-2 py-1 rounded-sm text-[12px] font-medium ${
                    codeViewMode === 'after'
                      ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                  }`}
                >
                  After
                </button>
                <button
                  type="button"
                  onClick={() => setCodeViewMode('before')}
                  className={`px-2 py-1 rounded-sm text-[12px] font-medium ${
                    codeViewMode === 'before'
                      ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                  }`}
                >
                  Before
                </button>
              </div>
            </div>
            <p className="text-[14px] leading-5 text-light-on-surface dark:text-dark-on-surface">
              {selectedBuilding.story}
            </p>
          </article>

          {/* Read-only Code Viewer */}
          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Solution · Python 3 ({codeViewMode === 'after' ? 'Optimized' : 'Baseline'})
              </span>
              <button
                type="button"
                onClick={handleCopyCode}
                className="inline-flex items-center gap-1 text-[12px] font-medium text-light-primary dark:text-dark-primary hover:underline"
              >
                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                  content_copy
                </span>
                <span>{copiedCode ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <pre className="p-3 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[12px] text-light-on-surface dark:text-dark-on-surface overflow-x-auto leading-relaxed max-h-56">
              {codeViewMode === 'after' ? selectedBuilding.codeAfter : selectedBuilding.codeBefore}
            </pre>
          </div>

          {/* Connections: Built on / Led to */}
          {(selectedBuilding.builtOn.length > 0 || selectedBuilding.ledTo.length > 0) && (
            <div className="flex flex-col gap-2 pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
              {selectedBuilding.builtOn.length > 0 && (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Built on
                  </span>
                  <div className="flex flex-wrap items-center justify-end gap-1">
                    {selectedBuilding.builtOn.map((id) => {
                      const target = buildings.find((item) => item.id === id);
                      if (!target) return null;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => handleSelectBuilding(id)}
                          className="px-2 py-1 rounded bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface text-[12px] font-medium hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high"
                        >
                          {target.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {selectedBuilding.ledTo.length > 0 && (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Led to
                  </span>
                  <div className="flex flex-wrap items-center justify-end gap-1">
                    {selectedBuilding.ledTo.map((id) => {
                      const target = buildings.find((item) => item.id === id);
                      if (!target) return null;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => handleSelectBuilding(id)}
                          className="px-2 py-1 rounded bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface text-[12px] font-medium hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high"
                        >
                          {target.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Visibility Toggle & Primary Actions */}
          <div className="mt-auto pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-[14px] text-light-on-surface dark:text-dark-on-surface">
                Public code on profile
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={selectedBuilding.isPublic}
                onClick={() => toggleBuildingVisibility(selectedBuilding.id)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-150 ${
                  selectedBuilding.isPublic
                    ? 'bg-light-primary dark:bg-dark-primary'
                    : 'bg-light-outline dark:bg-dark-outline'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-light-on-primary dark:bg-dark-on-primary transition-transform duration-150 ${
                    selectedBuilding.isPublic ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => navigate(`/problems/${selectedBuilding.slug}`)}
                className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[14px] font-medium hover:opacity-90 whitespace-nowrap"
              >
                Re-solve
              </button>
              <button
                type="button"
                onClick={() => navigate(`/problems/${selectedBuilding.slug}`)}
                className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline text-[14px] font-medium hover:bg-light-surface-container dark:hover:bg-dark-surface-container whitespace-nowrap"
              >
                Open problem
              </button>
            </div>
          </div>
            </>
          )}
        </aside>
      </main>
    </div>
  );
};