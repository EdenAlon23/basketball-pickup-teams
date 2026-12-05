'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';

type BoxScore = {
  id?: string;
  profileId: string;
  displayName: string | null;
  team: 'team_a' | 'team_b';
  points: number;
  rebounds: number | null;
  assists: number | null;
};

type Game = {
  id: string;
  reservationId: string;
  status: 'pending' | 'final';
  winner: 'team_a' | 'team_b' | 'draw' | null;
  playedAt: string | null;
};

type MeResponse = {
  id: string;
  role: 'staff' | 'customer';
  displayName: string | null;
};

type DraftLine = {
  key: string;
  profileId: string;
  team: 'team_a' | 'team_b';
  points: string;
  rebounds: string;
  assists: string;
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
    return 'Pickup game';
  }
  return new Date(iso).toLocaleString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function winnerLabel(winner: Game['winner']): string {
  if (winner === 'team_a') {
    return 'Team A wins';
  }
  if (winner === 'team_b') {
    return 'Team B wins';
  }
  if (winner === 'draw') {
    return 'Draw';
  }
  return 'Result pending';
}

function emptyDraft(seedProfileId = ''): DraftLine {
  return {
    key: `${String(Date.now())}-${Math.random().toString(16).slice(2)}`,
    profileId: seedProfileId,
    team: 'team_a',
    points: '0',
    rebounds: '',
    assists: '',
  };
}

/** NBA-app-style game box score with optional post-game recording form. */
export function GameDetailView({ gameId }: { gameId: string }) {
  const [game, setGame] = useState<Game | null>(null);
  const [boxScores, setBoxScores] = useState<BoxScore[]>([]);
  const [me, setMe] = useState<MeResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [winner, setWinner] = useState<'team_a' | 'team_b' | 'draw'>('team_a');
  const [drafts, setDrafts] = useState<DraftLine[]>([emptyDraft(), emptyDraft()]);

  const load = useCallback(async () => {
    setError(null);
    const [detail, meRes] = await Promise.all([
      fetch(`/api/games/${encodeURIComponent(gameId)}`).then((r) => readJson<{ game: Game; boxScores: BoxScore[] }>(r)),
      fetch('/api/me').then((r) => readJson<MeResponse>(r)),
    ]);
    setGame(detail.game);
    setBoxScores(detail.boxScores);
    setMe(meRes);
    if (detail.game.status === 'pending') {
      setDrafts([emptyDraft(meRes.id), { ...emptyDraft(), team: 'team_b' }]);
    }
  }, [gameId]);

  useEffect(() => {
    // Defer so the effect only schedules; state updates land in the async turn.
    const handle = window.setTimeout(() => {
      void load().catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'Failed to load game');
      });
    }, 0);
    return () => {
      window.clearTimeout(handle);
    };
  }, [load]);

  const teamA = useMemo(() => boxScores.filter((b) => b.team === 'team_a'), [boxScores]);
  const teamB = useMemo(() => boxScores.filter((b) => b.team === 'team_b'), [boxScores]);

  async function submitResult(event: { preventDefault(): void }) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const boxScoresPayload = drafts.map((d) => ({
        profileId: d.profileId.trim(),
        team: d.team,
        points: Number(d.points),
        rebounds: d.rebounds.trim() === '' ? null : Number(d.rebounds),
        assists: d.assists.trim() === '' ? null : Number(d.assists),
      }));
      const result = await fetch(`/api/games/${encodeURIComponent(gameId)}/result`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ winner, boxScores: boxScoresPayload }),
      }).then((r) => readJson<{ game: Game; boxScores: BoxScore[] }>(r));
      setGame(result.game);
      setBoxScores(result.boxScores);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to record result');
    } finally {
      setBusy(false);
    }
  }

  function updateDraft(key: string, patch: Partial<DraftLine>) {
    setDrafts((prev) => prev.map((row) => (row.key === key ? { ...row, ...patch } : row)));
  }

  return (
    <div className="stats-shell">
      <header className="calendar-header page-header">
        <p className="eyebrow">Box score</p>
        <h1>{game ? formatPlayedAt(game.playedAt) : 'Game'}</h1>
        <p>{game ? winnerLabel(game.winner) : 'Loading…'}</p>
      </header>

      {error ? (
        <p className="banner error" role="alert">
          {error}
        </p>
      ) : null}

      {game?.status === 'final' ? (
        <>
          <TeamBox title="Team A" lines={teamA} />
          <TeamBox title="Team B" lines={teamB} />
        </>
      ) : null}

      {game?.status === 'pending' ? (
        <section className="panel" aria-label="Record result">
          <h2>Record result</h2>
          <p className="muted">
            Staff or the session organizer can enter post-game stats. Points are required; rebounds and assists are
            optional.
          </p>
          <form
            className="stack-form interact-surface"
            onSubmit={(event) => {
              void submitResult(event);
            }}
          >
            <label className="field">
              <span>Winner</span>
              <select
                value={winner}
                onChange={(event) => {
                  setWinner(event.target.value as 'team_a' | 'team_b' | 'draw');
                }}
                disabled={busy}
              >
                <option value="team_a">Team A</option>
                <option value="team_b">Team B</option>
                <option value="draw">Draw</option>
              </select>
            </label>

            {drafts.map((draft, index) => (
              <fieldset key={draft.key} className="box-draft">
                <legend>Player {index + 1}</legend>
                <label className="field">
                  <span>Profile id</span>
                  <input
                    value={draft.profileId}
                    onChange={(event) => {
                      updateDraft(draft.key, { profileId: event.target.value });
                    }}
                    required
                    disabled={busy}
                    autoComplete="off"
                  />
                </label>
                <div className="field-row">
                  <label className="field">
                    <span>Team</span>
                    <select
                      value={draft.team}
                      onChange={(event) => {
                        updateDraft(draft.key, {
                          team: event.target.value as 'team_a' | 'team_b',
                        });
                      }}
                      disabled={busy}
                    >
                      <option value="team_a">Team A</option>
                      <option value="team_b">Team B</option>
                    </select>
                  </label>
                  <label className="field">
                    <span>PTS</span>
                    <input
                      inputMode="numeric"
                      value={draft.points}
                      onChange={(event) => {
                        updateDraft(draft.key, { points: event.target.value });
                      }}
                      required
                      disabled={busy}
                    />
                  </label>
                </div>
                <div className="field-row">
                  <label className="field">
                    <span>REB</span>
                    <input
                      inputMode="numeric"
                      value={draft.rebounds}
                      onChange={(event) => {
                        updateDraft(draft.key, { rebounds: event.target.value });
                      }}
                      disabled={busy}
                      placeholder="—"
                    />
                  </label>
                  <label className="field">
                    <span>AST</span>
                    <input
                      inputMode="numeric"
                      value={draft.assists}
                      onChange={(event) => {
                        updateDraft(draft.key, { assists: event.target.value });
                      }}
                      disabled={busy}
                      placeholder="—"
                    />
                  </label>
                </div>
              </fieldset>
            ))}

            <div className="app-nav">
              <button
                type="button"
                className="ghost"
                disabled={busy}
                onClick={() => {
                  setDrafts((prev) => [...prev, emptyDraft()]);
                }}
              >
                Add player
              </button>
              <button type="submit" disabled={busy}>
                {busy ? 'Saving…' : 'Save box score'}
              </button>
            </div>
            {me ? (
              <p className="muted">
                Signed in as {me.displayName ?? me.id} ({me.role}).
              </p>
            ) : null}
          </form>
        </section>
      ) : null}

      <p className="stack-note">
        <Link href="/leaderboard">Back to leaderboard</Link>
      </p>
    </div>
  );
}

function TeamBox({ title, lines }: { title: string; lines: BoxScore[] }) {
  return (
    <section className="panel" aria-label={title}>
      <h2>{title}</h2>
      {lines.length === 0 ? (
        <p className="muted">No players</p>
      ) : (
        <ul className="box-score-list">
          <li className="box-score-head" aria-hidden="true">
            <span>Player</span>
            <span>PTS</span>
            <span>REB</span>
            <span>AST</span>
          </li>
          {lines.map((line) => (
            <li key={line.profileId}>
              <span>{line.displayName ?? 'Player'}</span>
              <span>{line.points}</span>
              <span>{line.rebounds ?? '—'}</span>
              <span>{line.assists ?? '—'}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
