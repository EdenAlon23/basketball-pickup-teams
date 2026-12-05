'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';

type LeaderboardRow = {
  rank: number;
  profileId: string;
  displayName: string;
  rating: number;
  gamesPlayed: number;
  points: number;
  rebounds: number;
  assists: number;
};

type Group = { id: string; name: string };

type HistoryItem = {
  game: { id: string; playedAt: string | null; status: string; winner: string | null };
  boxScore: { points: number; rebounds: number | null; assists: number | null; team: string };
};

function errorMessageFromBody(data: unknown, status: number): string {
  if (typeof data === 'object' && data !== null && 'error' in data) {
    const value = Reflect.get(data, 'error');
    if (typeof value === 'string') {
      return value;
    }
  }
  return `Request failed (${String(status)})`;
}

async function readJson<T>(response: Response): Promise<T> {
  const data: unknown = await response.json();
  if (!response.ok) {
    throw new Error(errorMessageFromBody(data, response.status));
  }
  return data as T;
}

function formatPlayedAt(iso: string | null): string {
  if (!iso) {
    return '—';
  }
  return new Date(iso).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/** Mobile-first group/facility leaderboard plus personal game history. */
export function LeaderboardView() {
  const [rows, setRows] = useState<LeaderboardRow[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [groupId, setGroupId] = useState('');
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [myRating, setMyRating] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setBusy(true);
    setError(null);
    try {
      const query = groupId ? `?groupId=${encodeURIComponent(groupId)}` : '';
      const [board, groupsRes, mine] = await Promise.all([
        fetch(`/api/leaderboard${query}`).then((r) => readJson<{ leaderboard: LeaderboardRow[] }>(r)),
        fetch('/api/groups').then((r) => readJson<{ groups: Group[] }>(r)),
        fetch('/api/me/history').then((r) => readJson<{ rating: number; history: HistoryItem[] }>(r)),
      ]);
      setRows(board.leaderboard);
      setGroups(groupsRes.groups);
      setHistory(mine.history);
      setMyRating(mine.rating);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load leaderboard');
    } finally {
      setBusy(false);
    }
  }, [groupId]);

  useEffect(() => {
    // Defer so the effect only schedules; state updates land in the async turn.
    const handle = window.setTimeout(() => {
      void load().catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'Failed to load leaderboard');
      });
    }, 0);
    return () => {
      window.clearTimeout(handle);
    };
  }, [load]);

  return (
    <div className="stats-shell">
      <header className="calendar-header page-header">
        <p className="eyebrow">Pickup standings</p>
        <h1>Leaderboard</h1>
        <p>Ratings and career box scores — facility-wide or by group.</p>
        {myRating !== null ? <p className="muted">Your rating: {myRating}</p> : null}
      </header>

      {error ? (
        <p className="banner error" role="alert">
          {error}
        </p>
      ) : null}

      <section className="panel" aria-label="Leaderboard scope">
        <div className="interact-surface">
          <label className="field">
            <span>Scope</span>
            <select
              value={groupId}
              onChange={(event) => {
                setGroupId(event.target.value);
              }}
              disabled={busy}
            >
              <option value="">Facility</option>
              {groups.map((group) => (
                <option key={group.id} value={group.id}>
                  {group.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      <section className="panel" aria-label="Standings">
        <h2>Standings</h2>
        {rows.length === 0 ? (
          <p className="muted">{busy ? 'Loading…' : 'No players in this scope yet.'}</p>
        ) : (
          <ol className="leaderboard-list">
            {rows.map((row) => (
              <li key={row.profileId}>
                <div className="leaderboard-rank" aria-label={`Rank ${String(row.rank)}`}>
                  {row.rank}
                </div>
                <div className="leaderboard-main">
                  <strong>{row.displayName}</strong>
                  <span className="muted">
                    {row.gamesPlayed} GP · {row.points} PTS · {row.rebounds} REB · {row.assists} AST
                  </span>
                </div>
                <div className="leaderboard-rating" aria-label={`Rating ${String(row.rating)}`}>
                  {row.rating}
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section className="panel" aria-label="Your recent games">
        <h2>Your games</h2>
        {history.length === 0 ? (
          <p className="muted">No box scores yet. Record a pickup result to see history here.</p>
        ) : (
          <ul className="history-list">
            {history.map((item) => (
              <li key={item.game.id}>
                <Link href={`/games/${item.game.id}`}>
                  <strong>{formatPlayedAt(item.game.playedAt)}</strong>
                  <span className="muted">
                    {item.boxScore.points} PTS
                    {item.boxScore.rebounds !== null ? ` · ${String(item.boxScore.rebounds)} REB` : ''}
                    {item.boxScore.assists !== null ? ` · ${String(item.boxScore.assists)} AST` : ''}
                    {` · ${item.boxScore.team === 'team_a' ? 'Team A' : 'Team B'}`}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
