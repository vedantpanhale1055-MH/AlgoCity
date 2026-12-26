import React, { useEffect, useState } from 'react';
import { apiEnabled, apiGet } from '../api';
import { TopNav } from '../components/TopNav';
import { useAlgoCity } from '../context/AlgoCityContext';

interface Row { handle: string; buildings: number; rank: number }
interface Board { builders: Row[]; me: Row | null }
type Period = 'week' | 'all';

export const LeaderboardPage: React.FC = () => {
  const { navigate } = useAlgoCity();
  const [period, setPeriod] = useState<Period>('week');
  const [board, setBoard] = useState<Board | null>(null);
  const [error, setError] = useState(!apiEnabled);

  useEffect(() => {
    if (!apiEnabled) return;
    let cancelled = false;
    setBoard(null);
    setError(false);
    apiGet<Board>(`/leaderboard?period=${period}`)
      .then((b) => !cancelled && setBoard(b))
      .catch(() => !cancelled && setError(true));
    return () => {
      cancelled = true;
    };
  }, [period]);

  const row = (r: Row, mine: boolean) => (
    <button
      key={r.handle}
      type="button"
      onClick={() => navigate(`/u/${r.handle}`)}
      className={`w-full text-left p-4 flex items-center justify-between gap-3 ${
        mine
          ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
          : 'text-light-on-surface dark:text-dark-on-surface hover:bg-light-background dark:hover:bg-dark-background'
      }`}
    >
      <span className="flex items-center gap-3 min-w-0">
        <span className="font-mono text-[14px] tabular-nums">#{r.rank}</span>
        <span className="text-[16px] font-semibold truncate">
          @{r.handle}
          {mine && ' (You)'}
        </span>
      </span>
      <span className="font-mono text-[12px] tabular-nums shrink-0">
        {r.buildings} {r.buildings === 1 ? 'building' : 'buildings'}
      </span>
    </button>
  );

  const message = error
    ? 'Could not load the leaderboard.'
    : !board
      ? 'Loading…'
      : board.builders.length === 0
        ? 'No buildings yet. Solve a problem to take the first spot.'
        : null;

  return (
    <div className="min-h-screen flex flex-col bg-light-background dark:bg-dark-background text-light-on-background dark:text-dark-on-background">
      <TopNav active="leaderboard" />

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-8 flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-[28px] leading-9 font-semibold">Leaderboard</h1>
          <div className="inline-flex p-1 rounded bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant gap-1">
            {(['week', 'all'] as const).map((p) => (
              <button
                key={p}
                type="button"
                aria-pressed={period === p}
                onClick={() => setPeriod(p)}
                className={`px-3 py-1 rounded-sm text-[14px] font-medium ${
                  period === p
                    ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                {p === 'week' ? 'This week' : 'All time'}
              </button>
            ))}
          </div>
        </div>

        <section
          aria-label="Rankings"
          className="rounded-2xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant divide-y divide-light-outline-variant dark:divide-dark-outline-variant overflow-hidden"
        >
          {message ? (
            <p className="p-4 text-[14px]">{message}</p>
          ) : (
            <>
              {board?.me && !board.builders.some((r) => r.handle === board.me?.handle) && row(board.me, true)}
              {board?.builders.map((r) => row(r, r.handle === board.me?.handle))}
            </>
          )}
        </section>
      </main>
    </div>
  );
};