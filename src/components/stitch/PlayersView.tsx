'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AppShell } from './AppShell';
import { DEMO_PLAYERS, type DemoPlayer } from './demo-data';

const POSITIONS = ['All', 'PG', 'SG', 'SF', 'PF', 'C'] as const;

export function PlayersView() {
  const [players, setPlayers] = useState<DemoPlayer[]>(DEMO_PLAYERS);
  const [query, setQuery] = useState('');
  const [position, setPosition] = useState<(typeof POSITIONS)[number]>('All');
  const [invited, setInvited] = useState<Record<string, boolean>>({});
  const [usingDemo, setUsingDemo] = useState(true);

  const load = useCallback(async () => {
    try {
      const [indRes, boardRes] = await Promise.all([fetch('/api/individuals'), fetch('/api/leaderboard')]);
      const ratingByName = new Map<string, number>();
      if (boardRes.ok) {
        const board: unknown = await boardRes.json();
        if (typeof board === 'object' && board !== null && Array.isArray(Reflect.get(board, 'leaderboard'))) {
          for (const row of Reflect.get(board, 'leaderboard') as {
            displayName: string;
            rating: number;
          }[]) {
            ratingByName.set(row.displayName.toLowerCase(), row.rating);
          }
        }
      }
      if (indRes.ok) {
        const data: unknown = await indRes.json();
        if (typeof data === 'object' && data !== null && Array.isArray(Reflect.get(data, 'individuals'))) {
          const rows = Reflect.get(data, 'individuals') as { id: string; displayName: string }[];
          if (rows.length > 0) {
            const positions = ['PG', 'SG', 'SF', 'PF', 'C'] as const;
            setPlayers(
              rows.map((row, i) => {
                const rating = ratingByName.get(row.displayName.toLowerCase()) ?? 5;
                const position = positions[i % positions.length] ?? 'PG';
                return {
                  id: row.id,
                  name: row.displayName,
                  position,
                  ovr: rating * 10,
                  wins: 0,
                  losses: 0,
                  rating,
                };
              }),
            );
            setUsingDemo(false);
            return;
          }
        }
      }
      setUsingDemo(true);
      setPlayers(DEMO_PLAYERS);
    } catch {
      setUsingDemo(true);
      setPlayers(DEMO_PLAYERS);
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

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return players.filter((p) => {
      if (position !== 'All' && p.position !== position) {
        return false;
      }
      if (!q) {
        return true;
      }
      return p.name.toLowerCase().includes(q);
    });
  }, [players, position, query]);

  return (
    <AppShell
      title="Players"
      subtitle="Search the facility roster and queue invites."
      actions={
        <Link className="st-pill st-pill--ghost" href="/stats">
          Stats
        </Link>
      }
    >
      {usingDemo ? (
        <p className="st-banner st-banner--muted">Demo roster — live individuals load when authenticated.</p>
      ) : null}

      <label className="st-visually-hidden" htmlFor="player-search">
        Search player name
      </label>
      <input
        id="player-search"
        className="st-search"
        placeholder="Search player name..."
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
        }}
      />

      <div className="st-chip-row" role="toolbar" aria-label="Position filters">
        {POSITIONS.map((pos) => (
          <button
            key={pos}
            type="button"
            className="st-chip"
            aria-pressed={position === pos}
            onClick={() => {
              setPosition(pos);
            }}
          >
            {pos}
          </button>
        ))}
      </div>

      <div className="st-section-head">
        <h2>Roster</h2>
        <span className="st-badge st-badge--upcoming">{filtered.length} ACTIVE</span>
      </div>

      <ul className="st-player-list">
        {filtered.map((p) => {
          const on = Boolean(invited[p.id]);
          return (
            <li key={p.id} className="st-player-row">
              <span className="st-avatar">{p.position}</span>
              <div className="st-player-main">
                <strong>{p.name}</strong>
                <span>
                  OVR {p.ovr}
                  {usingDemo ? ` · ${String(p.wins)}W - ${String(p.losses)}L` : ` · rating ${String(p.rating)}`}
                </span>
              </div>
              <button
                type="button"
                className={on ? 'st-btn st-btn--primary' : 'st-btn st-btn--ghost'}
                aria-pressed={on}
                onClick={() => {
                  setInvited((prev) => ({ ...prev, [p.id]: !prev[p.id] }));
                }}
              >
                {on ? 'Invited' : 'Invite'}
              </button>
            </li>
          );
        })}
      </ul>
    </AppShell>
  );
}
