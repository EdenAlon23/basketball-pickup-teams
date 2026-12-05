'use client';

import { useCallback, useEffect, useState } from 'react';
import { AppShell } from './AppShell';
import { DEMO_COURTS, type DemoCourt } from './demo-data';
import { Icon } from './icons';

type CourtDto = {
  id: string;
  name: string;
  active: boolean;
  isOutdoor?: boolean;
  locationNotes?: string | null;
};

function demoFallback(index: number): DemoCourt {
  const court = DEMO_COURTS[index % DEMO_COURTS.length];
  if (court) {
    return court;
  }
  return {
    id: 'demo-fallback',
    name: 'Court',
    mode: 'Full 5v5',
    capacity: 10,
    booked: 0,
    active: true,
    players: [],
  };
}

function toDemoShape(courts: CourtDto[]): DemoCourt[] {
  return courts.map((c, index) => {
    const fallback = demoFallback(index);
    return {
      id: c.id,
      name: c.name,
      mode: c.isOutdoor ? 'Outdoor' : fallback.mode,
      capacity: fallback.capacity,
      booked: fallback.booked,
      active: c.active,
      players: fallback.players,
    };
  });
}

export function CourtComplexView() {
  const [courts, setCourts] = useState<DemoCourt[]>(DEMO_COURTS);
  const [usingDemo, setUsingDemo] = useState(true);
  const [isStaff, setIsStaff] = useState(false);
  const [zoomedId, setZoomedId] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const [meRes, courtsRes] = await Promise.all([fetch('/api/me'), fetch('/api/courts')]);
      if (meRes.ok) {
        const me: unknown = await meRes.json();
        if (typeof me === 'object' && me !== null && Reflect.get(me, 'role') === 'staff') {
          setIsStaff(true);
        }
      }
      if (!courtsRes.ok) {
        setUsingDemo(true);
        setCourts(DEMO_COURTS);
        return;
      }
      const data: unknown = await courtsRes.json();
      if (typeof data === 'object' && data !== null && 'courts' in data && Array.isArray(Reflect.get(data, 'courts'))) {
        const rows = Reflect.get(data, 'courts') as CourtDto[];
        if (rows.length > 0) {
          setCourts(toDemoShape(rows.filter((c) => c.active)));
          setUsingDemo(false);
          return;
        }
      }
      setUsingDemo(true);
      setCourts(DEMO_COURTS);
    } catch {
      setUsingDemo(true);
      setCourts(DEMO_COURTS);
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

  const zoomed = courts.find((c) => c.id === zoomedId) ?? null;

  async function addCourt() {
    const name = newName.trim();
    if (!name) {
      return;
    }
    setBusy(true);
    setError(null);
    const optimistic: DemoCourt = {
      id: `local-${String(Date.now())}`,
      name,
      mode: 'Full 5v5',
      capacity: 10,
      booked: 0,
      active: true,
      players: [],
    };
    setCourts((prev) => [...prev, optimistic]);
    setSheetOpen(false);
    setNewName('');

    if (usingDemo && !isStaff) {
      setBusy(false);
      return;
    }

    try {
      const res = await fetch('/api/courts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, active: true }),
      });
      if (!res.ok) {
        // Keep optimistic local court when API refuses (unsigned / non-staff).
        if (res.status === 401 || res.status === 403) {
          setUsingDemo(true);
        } else {
          setCourts((prev) => prev.filter((c) => c.id !== optimistic.id));
          const body: unknown = await res.json().catch(() => null);
          const message =
            typeof body === 'object' && body !== null && typeof Reflect.get(body, 'error') === 'string'
              ? String(Reflect.get(body, 'error'))
              : 'Could not add court';
          setError(message);
        }
      } else {
        await load();
      }
    } catch {
      setUsingDemo(true);
    } finally {
      setBusy(false);
    }
  }

  async function removeCourt(court: DemoCourt) {
    if (!window.confirm(`Remove ${court.name}?`)) {
      return;
    }
    setCourts((prev) => prev.filter((c) => c.id !== court.id));
    if (zoomedId === court.id) {
      setZoomedId(null);
    }
    if (usingDemo || court.id.startsWith('local-') || court.id.startsWith('demo-')) {
      return;
    }
    try {
      await fetch('/api/courts', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: court.id, active: false }),
      });
    } catch {
      /* optimistic remove kept */
    }
  }

  return (
    <AppShell
      title="Court Complex"
      subtitle="Tap any court to zoom in and view booked players."
      actions={
        <button
          type="button"
          className="st-pill st-pill--cyan"
          onClick={() => {
            setSheetOpen(true);
          }}
        >
          <Icon name="add" />
          Add Court
        </button>
      }
    >
      {usingDemo ? (
        <p className="st-banner st-banner--muted">Showing facility demo courts until Neon responds.</p>
      ) : null}
      {error ? <p className="st-banner st-banner--error">{error}</p> : null}

      <div className={`st-complex-layout${zoomed ? ' has-zoom' : ''}`}>
        <div className="st-court-grid">
          {courts.map((court) => (
            <button
              key={court.id}
              type="button"
              className={`st-court-card${zoomedId === court.id ? ' is-zoomed' : ''}`}
              onClick={() => {
                setZoomedId((id) => (id === court.id ? null : court.id));
              }}
              aria-expanded={zoomedId === court.id}
            >
              <h3>{court.name}</h3>
              <span className="mode">{court.mode}</span>
              <div className="st-mini-court" aria-hidden="true">
                <span className="ball-dot" />
              </div>
              <div className="st-court-foot">
                <span className="st-occ">
                  {court.booked}/{court.capacity}
                </span>
                <Icon name="zoom_in" />
              </div>
            </button>
          ))}
        </div>

        {zoomed ? (
          <section className="st-zoom-panel" aria-label={`${zoomed.name} players`}>
            <div className="st-section-head">
              <h3>{zoomed.name}</h3>
              {isStaff || usingDemo ? (
                <button type="button" className="st-pill st-pill--ghost" onClick={() => void removeCourt(zoomed)}>
                  Remove
                </button>
              ) : null}
            </div>
            {zoomed.players.length === 0 ? (
              <p className="st-lead">No booked players on this court yet.</p>
            ) : (
              <ul className="st-player-list">
                {zoomed.players.map((p) => (
                  <li key={p.id} className="st-player-row">
                    <span className="st-avatar">{p.position}</span>
                    <div className="st-player-main">
                      <strong>{p.name}</strong>
                      <span>OVR {p.ovr}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ) : null}
      </div>

      {sheetOpen ? (
        <div className="st-sheet" role="dialog" aria-modal="true" aria-labelledby="add-court-title">
          <div className="st-sheet-panel">
            <h2 id="add-court-title">Add Court</h2>
            <label className="st-field">
              <span>Court name</span>
              <input
                value={newName}
                onChange={(e) => {
                  setNewName(e.target.value);
                }}
                placeholder="Court 5 - Annex"
                autoFocus
              />
            </label>
            <div className="st-sheet-actions">
              <button
                type="button"
                className="st-btn st-btn--ghost"
                onClick={() => {
                  setSheetOpen(false);
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                className="st-btn st-btn--primary"
                disabled={busy || !newName.trim()}
                onClick={() => void addCourt()}
              >
                Save Court
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </AppShell>
  );
}
