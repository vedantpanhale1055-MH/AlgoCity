import React, { useEffect, useState } from 'react';
import { useAlgoCity } from '../context/AlgoCityContext';

export const TimelapseReplayOverlay: React.FC = () => {
  const { replayOpen, setReplayOpen, setShareOpen, totalBuildingsCount } = useAlgoCity();
  const [progress, setProgress] = useState(72);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<1 | 1.5 | 2>(1.5);

  useEffect(() => {
    if (!replayOpen || !playing) return;
    const interval = setInterval(() => {
      setProgress((p) => (p >= 100 ? 0 : Math.min(100, p + speed * 1.5)));
    }, 150);
    return () => clearInterval(interval);
  }, [replayOpen, playing, speed]);

  if (!replayOpen) return null;

  const builtShown = Math.max(1, Math.round((progress / 100) * totalBuildingsCount));
  const currentSec = Math.round((progress / 100) * 20);
  const timeFormatted = `00:${String(currentSec).padStart(2, '0')} / 00:20`;

  const stage =
    progress < 35
      ? {
          dateLabel: 'Feb 18 · Day 4',
          milestone: 'Milestone: Two Sum Spire reached Landmark O(n)',
        }
      : progress < 75
        ? {
            dateLabel: 'Mar 03 · Day 18',
            milestone: 'Milestone: BFS Tower upgraded with O(V + E) queue',
          }
        : {
            dateLabel: 'Mar 07 · Day 22',
            milestone: 'Milestone: Dijkstra Skyscraper unlocked Gold Optimal Path',
          };

  const cycleSpeed = () => {
    setSpeed((s) => (s === 1 ? 1.5 : s === 1.5 ? 2 : 1));
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Time-lapse Replay"
      className="fixed inset-0 z-50 bg-dark-background text-dark-on-background flex flex-col justify-between p-6 overflow-hidden"
    >
      {/* Top-Left Date Ticker & Top-Right Close */}
      <header className="z-20 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 px-4 py-2 rounded-xl bg-dark-surface border border-dark-outline">
          <span className="font-mono text-[14px] font-medium text-dark-on-surface tabular-nums">
            {stage.dateLabel}
          </span>
          <span className="text-dark-outline" aria-hidden="true">
            ·
          </span>
          <span className="text-[12px] font-medium text-dark-on-surface-variant tabular-nums">
            {builtShown} / {totalBuildingsCount} buildings
          </span>
        </div>

        <button
          type="button"
          onClick={() => setReplayOpen(false)}
          aria-label="Close time-lapse replay"
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-dark-surface text-dark-on-surface border border-dark-outline text-[14px] font-medium hover:bg-dark-surface-container"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            close
          </span>
          <span>Close</span>
        </button>
      </header>

      {/* Center Replay Stage */}
      <main className="flex-1 flex flex-col items-center justify-center relative py-6">
        <div className="mb-4 px-4 py-2 rounded-full bg-dark-primary-container border border-dark-primary text-dark-on-primary-container flex items-center gap-2 shadow-md">
          <span
            className="material-symbols-outlined text-[18px] text-dark-gold-line"
            style={{ fontVariationSettings: "'FILL' 1" }}
            aria-hidden="true"
          >
            auto_awesome
          </span>
          <span className="text-[14px] font-medium">{stage.milestone}</span>
        </div>

        <svg
          viewBox="0 0 820 440"
          className="w-full max-w-4xl h-auto"
          role="img"
          aria-label="Time-lapse city growth animation frame"
        >
          <polygon
            points="120,260 410,115 700,260 410,405"
            className="fill-dark-surface stroke-dark-outline"
            strokeWidth="1.5"
          />

          {progress >= 35 && (
            <path d="M 280,255 L 410,220" className="stroke-dark-gold-line" strokeWidth="3.5" fill="none" />
          )}
          {progress >= 65 && (
            <path d="M 410,220 L 460,175" className="stroke-dark-green-line" strokeWidth="3" fill="none" />
          )}
          {progress >= 75 && (
            <path d="M 410,220 L 540,265" className="stroke-dark-gold-line line-pulse" strokeWidth="3.5" fill="none" />
          )}

          {/* Landmark (Stage 1) */}
          {progress >= 10 && (
            <g className="building-spawn-anim">
              <polygon points="256,255 280,267 280,160 256,148" className="fill-dark-primary" />
              <polygon points="280,267 304,255 304,148 280,160" className="fill-dark-accent opacity-85" />
              <polygon points="256,148 280,136 304,148 280,160" className="fill-dark-gold-line" />
            </g>
          )}

          {/* Active Spawning Tower (Stage 2) */}
          {progress >= 35 && (
            <g className="building-spawn-anim">
              <polygon points="386,220 410,232 410,120 386,108" className="fill-dark-primary" />
              <polygon points="410,232 434,220 434,108 410,120" className="fill-dark-accent opacity-85" />
              <polygon points="386,108 410,96 434,108 410,120" className="fill-dark-gold-line" />
              <rect x="394" y="132" width="6" height="8" rx="1" className="fill-window-lit" />
              <rect x="394" y="152" width="6" height="8" rx="1" className="fill-window-lit" />
            </g>
          )}

          {/* Skyscraper (Stage 3) */}
          {progress >= 70 && (
            <g className="building-spawn-anim">
              <polygon points="516,265 540,277 540,175 516,163" className="fill-dark-green-line" />
              <polygon points="540,277 564,265 564,163 540,175" className="fill-dark-success opacity-80" />
              <rect x="524" y="188" width="5" height="7" rx="1" className="fill-window-lit" />
              <rect x="524" y="206" width="5" height="7" rx="1" className="fill-window-lit" />
            </g>
          )}
        </svg>
      </main>

      {/* Bottom Replay Control Bar */}
      <footer className="z-20 max-w-3xl w-full mx-auto rounded-2xl bg-dark-surface border border-dark-outline p-3 flex flex-wrap items-center justify-between gap-3 shadow-lg">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? 'Pause replay' : 'Play replay'}
            className="w-8 h-8 rounded bg-dark-primary text-dark-on-primary inline-flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              {playing ? 'pause' : 'play_arrow'}
            </span>
          </button>
          <span className="font-mono text-[12px] text-dark-on-surface tabular-nums">
            {timeFormatted}
          </span>
        </div>

        <div className="flex-1 min-w-[180px] flex items-center gap-2">
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(progress)}
            onChange={(e) => {
              setPlaying(false);
              setProgress(Number(e.target.value));
            }}
            aria-label="Replay timeline"
            className="w-full accent-dark-primary cursor-pointer"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={cycleSpeed}
            className="px-3 py-1 rounded bg-dark-surface-container border border-dark-outline font-mono text-[12px] text-dark-on-surface hover:border-dark-primary"
          >
            {speed}x
          </button>
          <button
            type="button"
            onClick={() => {
              setReplayOpen(false);
              setShareOpen(true);
            }}
            className="inline-flex items-center gap-1 px-3 py-1 rounded bg-dark-surface-container border border-dark-outline text-[12px] font-medium text-dark-on-surface hover:border-dark-primary"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              ios_share
            </span>
            <span>Share</span>
          </button>
        </div>
      </footer>
    </div>
  );
};
