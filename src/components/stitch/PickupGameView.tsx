'use client';

import { useMemo, useState } from 'react';
import { balanceTeams, type Player } from '@/domain/balance';
import { AppShell } from './AppShell';
import { DEMO_PICKUP_ROSTER, type DemoPlayer } from './demo-data';

type Stage = 'attendance' | 'teams' | 'result';

export function PickupGameView() {
  const [stage, setStage] = useState<Stage>('attendance');
  const [roster] = useState<DemoPlayer[]>(DEMO_PICKUP_ROSTER);
  const [checked, setChecked] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(DEMO_PICKUP_ROSTER.map((p, i) => [p.id, i < 8])),
  );
  const [seed, setSeed] = useState(1);
  const [teamA, setTeamA] = useState<Player[]>([]);
  const [teamB, setTeamB] = useState<Player[]>([]);
  const [waiting, setWaiting] = useState<Player[]>([]);
  const [diff, setDiff] = useState<number | null>(null);
  const [scoreA, setScoreA] = useState('21');
  const [scoreB, setScoreB] = useState('18');
  const [error, setError] = useState<string | null>(null);
  const [finalized, setFinalized] = useState(false);

  const checkedCount = useMemo(() => Object.values(checked).filter(Boolean).length, [checked]);

  function toggle(id: string) {
    setChecked((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function generateTeams(nextSeed = seed) {
    setError(null);
    const players: Player[] = roster
      .filter((p) => checked[p.id])
      .map((p) => ({
        id: p.id,
        name: p.name,
        rating: Math.min(10, Math.max(1, Math.round(p.ovr / 10))),
      }));
    const outcome = balanceTeams(players, nextSeed);
    if (!outcome.ok) {
      const code = outcome.error.code;
      if (code === 'TOO_FEW_PLAYERS') {
        setError(`Need at least 6 checked-in players (have ${String(outcome.error.count)}).`);
      } else if (code === 'TOO_MANY_PLAYERS') {
        setError(`Too many players (${String(outcome.error.count)}). Cap is 15.`);
      } else {
        setError('Could not balance teams.');
      }
      return;
    }
    setTeamA(outcome.value.teamA);
    setTeamB(outcome.value.teamB);
    setWaiting(outcome.value.waiting);
    setDiff(outcome.value.ratingDiff);
    setSeed(nextSeed);
    setStage('teams');
  }

  return (
    <AppShell
      title="Pickup Game"
      subtitle="Check in players, auto-balance teams, and log final score."
      actions={<span className="st-badge st-badge--upcoming">Court 1 · 5v5</span>}
    >
      <div className="st-stepper" aria-label="Pickup stages">
        <div className={`st-step${stage === 'attendance' ? ' is-active' : ' is-done'}`}>1. Attendance</div>
        <div className={`st-step${stage === 'teams' ? ' is-active' : stage === 'result' ? ' is-done' : ''}`}>
          2. Teams
        </div>
        <div className={`st-step${stage === 'result' ? ' is-active' : ''}`}>3. Result</div>
      </div>

      {error ? <p className="st-banner st-banner--error">{error}</p> : null}

      {stage === 'attendance' ? (
        <>
          <ul className="st-player-list">
            {roster.map((p) => {
              const on = Boolean(checked[p.id]);
              return (
                <li key={p.id} className="st-player-row">
                  <span className="st-avatar">{p.position}</span>
                  <div className="st-player-main">
                    <strong>{p.name}</strong>
                    <span>OVR {p.ovr}</span>
                  </div>
                  <button
                    type="button"
                    className={`st-check${on ? ' is-on' : ''}`}
                    aria-pressed={on}
                    onClick={() => {
                      toggle(p.id);
                    }}
                  >
                    {on ? 'Checked In' : 'Tap to Check In'}
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="st-sticky-cta">
            <button
              type="button"
              className="st-btn st-btn--primary st-btn--block"
              onClick={() => {
                generateTeams(seed);
              }}
            >
              Generate Balanced Teams ({checkedCount})
            </button>
          </div>
        </>
      ) : null}

      {stage === 'teams' ? (
        <>
          {diff !== null ? (
            <p className="st-lead">
              Rating differential {diff.toFixed(1)} · seed {seed}
            </p>
          ) : null}
          <div className="st-team-board">
            <div className="st-team">
              <h3>Team A</h3>
              <ul>
                {teamA.map((p) => (
                  <li key={p.id}>
                    {p.name} · {p.rating}
                  </li>
                ))}
              </ul>
            </div>
            <div className="st-team">
              <h3>Team B</h3>
              <ul>
                {teamB.map((p) => (
                  <li key={p.id}>
                    {p.name} · {p.rating}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          {waiting.length > 0 ? <p className="st-lead">Waiting: {waiting.map((p) => p.name).join(', ')}</p> : null}
          <div className="st-chip-row">
            <button
              type="button"
              className="st-btn st-btn--ghost"
              onClick={() => {
                setStage('attendance');
              }}
            >
              Back
            </button>
            <button
              type="button"
              className="st-btn st-btn--orange"
              onClick={() => {
                generateTeams(seed + 1);
              }}
            >
              Reshuffle
            </button>
            <button
              type="button"
              className="st-btn st-btn--primary"
              onClick={() => {
                setStage('result');
              }}
            >
              Enter Result
            </button>
          </div>
        </>
      ) : null}

      {stage === 'result' ? (
        <>
          <div className="st-scoreboard">
            <label className="st-score-field">
              <span>Team A</span>
              <input
                inputMode="numeric"
                value={scoreA}
                onChange={(e) => {
                  setScoreA(e.target.value);
                }}
                aria-label="Team A score"
              />
            </label>
            <span className="vs">VS</span>
            <label className="st-score-field">
              <span>Team B</span>
              <input
                inputMode="numeric"
                value={scoreB}
                onChange={(e) => {
                  setScoreB(e.target.value);
                }}
                aria-label="Team B score"
              />
            </label>
          </div>
          {finalized ? (
            <p className="st-banner st-banner--muted">
              Result logged locally ({scoreA}–{scoreB}). Wire to `/api/games/[id]/result` when a live game id is
              available.
            </p>
          ) : null}
          <div className="st-chip-row">
            <button
              type="button"
              className="st-btn st-btn--ghost"
              onClick={() => {
                setStage('teams');
              }}
            >
              Back
            </button>
            <button
              type="button"
              className="st-btn st-btn--primary"
              onClick={() => {
                setFinalized(true);
              }}
            >
              Finalize Score
            </button>
          </div>
        </>
      ) : null}
    </AppShell>
  );
}
