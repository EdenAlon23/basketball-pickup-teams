'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { AppShell } from './AppShell';
import { DEMO_LEADERBOARD } from './demo-data';

type Tab = 'leaderboard' | 'box';

type BoardRow = {
  rank: number;
  profileId: string;
  displayName: string;
  rating: number;
  gamesPlayed: number;
  points: number;
  rebounds: number;
  assists: number;
  record?: string;
  ppg?: number;
};

export function StatsView() {
  const [tab, setTab] = useState<Tab>('leaderboard');
  const [rows, setRows] = useState<BoardRow[]>(DEMO_LEADERBOARD);
  const [usingDemo, setUsingDemo] = useState(true);
  const [history, setHistory] = useState<
    { gameId: string; label: string; points: number; rebounds: number; assists: number }[]
  >([]);

  const load = useCallback(async () => {
    try {
      const [boardRes, histRes] = await Promise.all([fetch('/api/leaderboard'), fetch('/api/me/history')]);
      if (boardRes.ok) {
        const data: unknown = await boardRes.json();
        if (typeof data === 'object' && data !== null && Array.isArray(Reflect.get(data, 'leaderboard'))) {
          const board = Reflect.get(data, 'leaderboard') as BoardRow[];
          if (board.length > 0) {
            setRows(
              board.map((r) => ({
                ...r,
                ppg: r.gamesPlayed > 0 ? Number((r.points / r.gamesPlayed).toFixed(1)) : 0,
                record: `${String(r.gamesPlayed)} GP`,
              })),
            );
            setUsingDemo(false);
          }
        }
      }
      if (histRes.ok) {
        const mine: unknown = await histRes.json();
        if (typeof mine === 'object' && mine !== null && Array.isArray(Reflect.get(mine, 'history'))) {
          const items = Reflect.get(mine, 'history') as {
            game: { id: string; playedAt: string | null; winner: string | null };
            boxScore: { points: number; rebounds: number | null; assists: number | null };
          }[];
          setHistory(
            items.map((item) => ({
              gameId: item.game.id,
              label: item.game.playedAt
                ? new Date(item.game.playedAt).toLocaleString(undefined, {
                    month: 'short',
                    day: 'numeric',
                  })
                : 'Game',
              points: item.boxScore.points,
              rebounds: item.boxScore.rebounds ?? 0,
              assists: item.boxScore.assists ?? 0,
            })),
          );
        }
      }
    } catch {
      setUsingDemo(true);
      setRows(DEMO_LEADERBOARD);
    }
  }, []);

  useEffect(() => {
    const handle = window.setTimeout(() => {
      void load();
    }, 0);
    return () => {
      window.clearTimeout(handle);
    };
  }, [load]);

  const you = rows.find((r) => r.displayName.includes('Marcus')) ?? rows[1] ?? rows[0];

  return (
    <AppShell
      title="Statistics"
      subtitle="Personal averages, leaderboard, and box scores."
      actions={
        <Link className="st-pill st-pill--ghost" href="/players">
          Players
        </Link>
      }
    >
      {usingDemo ? <p className="st-banner st-banner--muted">Demo standings until leaderboard API responds.</p> : null}

      {you ? (
        <section className="st-run-card" aria-label="Personal averages">
          <h3>
            {you.displayName}
            {usingDemo ? ' (You)' : ''}
          </h3>
          <p className="st-lead" style={{ marginBottom: 0 }}>
            {you.record ?? `${String(you.gamesPlayed)} games`} · rating {you.rating}
          </p>
          <div className="st-avg-grid">
            <div className="st-avg">
              <strong>{you.ppg ?? (you.gamesPlayed ? (you.points / you.gamesPlayed).toFixed(1) : '—')}</strong>
              <span>PPG</span>
            </div>
            <div className="st-avg">
              <strong>{you.gamesPlayed ? (you.rebounds / you.gamesPlayed).toFixed(1) : usingDemo ? '6.2' : '—'}</strong>
              <span>RPG</span>
            </div>
            <div className="st-avg">
              <strong>{you.gamesPlayed ? (you.assists / you.gamesPlayed).toFixed(1) : usingDemo ? '5.1' : '—'}</strong>
              <span>APG</span>
            </div>
            <div className="st-avg st-avg--hot">
              <strong>{usingDemo ? '77.8%' : '—'}</strong>
              <span>WIN%</span>
            </div>
          </div>
        </section>
      ) : null}

      <div className="st-chip-row" role="tablist" aria-label="Stats views">
        <button
          type="button"
          className="st-chip"
          role="tab"
          aria-selected={tab === 'leaderboard'}
          aria-pressed={tab === 'leaderboard'}
          onClick={() => {
            setTab('leaderboard');
          }}
        >
          Leaderboard
        </button>
        <button
          type="button"
          className="st-chip"
          role="tab"
          aria-selected={tab === 'box'}
          aria-pressed={tab === 'box'}
          onClick={() => {
            setTab('box');
          }}
        >
          Box Scores
        </button>
      </div>

      {tab === 'leaderboard' ? (
        <ul className="st-stat-list">
          {rows.map((r) => (
            <li key={r.profileId} className="st-stat-row">
              <span className="st-rank">{r.rank}</span>
              <div className="st-player-main">
                <strong>{r.displayName}</strong>
                <span>
                  {r.record ?? `${String(r.gamesPlayed)} GP`} · {r.ppg ?? 0} PPG
                </span>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <ul className="st-stat-list">
          {(history.length > 0
            ? history
            : [
                { gameId: 'd1', label: 'Dec 3 · vs Night Owls', points: 22, rebounds: 7, assists: 6 },
                { gameId: 'd2', label: 'Nov 28 · Open Run', points: 16, rebounds: 5, assists: 4 },
                { gameId: 'd3', label: 'Nov 21 · Skill Lab', points: 19, rebounds: 8, assists: 3 },
              ]
          ).map((g) => (
            <li key={g.gameId} className="st-stat-row">
              <div className="st-player-main">
                <strong>{g.label}</strong>
                <span>
                  {g.points} PTS · {g.rebounds} REB · {g.assists} AST
                </span>
              </div>
              <Link
                className="st-pill st-pill--ghost"
                href={g.gameId.startsWith('d') ? '/leaderboard' : `/games/${g.gameId}`}
              >
                Open
              </Link>
            </li>
          ))}
        </ul>
      )}
    </AppShell>
  );
}
