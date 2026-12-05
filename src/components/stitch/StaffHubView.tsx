'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { AppShell } from './AppShell';
import { Icon } from './icons';

type Escalation = { id: string; from: string; body: string; open: boolean };

const INITIAL_ESCALATIONS: Escalation[] = [
  {
    id: 'e1',
    from: 'Jordan Hayes',
    body: 'Can we extend Court 2 by 30 minutes for the night run?',
    open: true,
  },
  {
    id: 'e2',
    from: 'Elena Rostova',
    body: 'Scoreboard on Court 4 is stuck on warm-up mode.',
    open: true,
  },
];

export function StaffHubView() {
  const [role, setRole] = useState<'staff' | 'customer' | 'unknown'>('unknown');
  const [lighting, setLighting] = useState(true);
  const [scoreboards, setScoreboards] = useState(true);
  const [escalations, setEscalations] = useState(INITIAL_ESCALATIONS);
  const [note, setNote] = useState('Extra basketballs locked in Cage B');
  const [posted, setPosted] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/me');
      if (!res.ok) {
        setRole('unknown');
        return;
      }
      const me: unknown = await res.json();
      if (typeof me === 'object' && me !== null && Reflect.get(me, 'role') === 'staff') {
        setRole('staff');
      } else {
        setRole('customer');
      }
    } catch {
      setRole('unknown');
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

  const e2eBypass = process.env.NEXT_PUBLIC_E2E_AUTH_BYPASS === '1';
  const allowed = role === 'staff' || e2eBypass || role === 'unknown';

  if (!allowed) {
    return (
      <AppShell title="Staff Hub" subtitle="Facility operations are staff-gated.">
        <p className="st-banner st-banner--error">
          Staff role required. Your Neon profile role is customer — ask facility staff for promotion.
        </p>
        <Link className="st-btn st-btn--primary" href="/">
          Back Home
        </Link>
      </AppShell>
    );
  }

  const openCount = escalations.filter((e) => e.open).length;

  return (
    <AppShell
      title="Staff Hub"
      subtitle="Court systems, FAQ escalations, and shift handover."
      actions={<span className="st-badge st-badge--upcoming">On Duty</span>}
    >
      {role === 'unknown' && !e2eBypass ? (
        <p className="st-banner st-banner--muted">
          Demo staff chrome — live gate uses `profiles.role === staff` via `/api/me`.
        </p>
      ) : null}

      <div className="st-section-head">
        <h2>
          <Icon name="engineering" /> Court Systems
        </h2>
      </div>
      <ul className="st-ops-list">
        <li className="st-ops-row">
          <div className="st-ops-main">
            <strong>LED Lighting</strong>
            <span>AUTO 100%</span>
          </div>
          <button
            type="button"
            className="st-toggle"
            aria-pressed={lighting}
            onClick={() => {
              setLighting((v) => !v);
            }}
          >
            {lighting ? 'Active' : 'Off'}
          </button>
        </li>
        <li className="st-ops-row">
          <div className="st-ops-main">
            <strong>Digital Scoreboards</strong>
            <span>SYNCED 4 COURTS</span>
          </div>
          <button
            type="button"
            className="st-toggle"
            aria-pressed={scoreboards}
            onClick={() => {
              setScoreboards((v) => !v);
            }}
          >
            {scoreboards ? 'Online' : 'Offline'}
          </button>
        </li>
        <li className="st-ops-row">
          <div className="st-ops-main">
            <strong>Maintenance Lock</strong>
            <span>Court 4 · Floor polish</span>
          </div>
          <span className="st-badge st-badge--upcoming">Scheduled</span>
        </li>
      </ul>

      <div className="st-section-head" style={{ marginTop: '1.25rem' }}>
        <h2>FAQ Escalations</h2>
        <span className="st-badge st-badge--upcoming">{openCount} Open</span>
      </div>
      <ul className="st-ops-list">
        {escalations.map((e) => (
          <li key={e.id} className="st-faq-card" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
            <div className="st-rental-top">
              <div>
                <h3 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1rem' }}>{e.from}</h3>
                <p style={{ margin: '0.35rem 0 0', color: 'var(--st-muted)' }}>{e.body}</p>
              </div>
              <span className={`st-badge ${e.open ? 'st-badge--upcoming' : 'st-badge--completed'}`}>
                {e.open ? 'Open' : 'Resolved'}
              </span>
            </div>
            {e.open ? (
              <button
                type="button"
                className="st-btn st-btn--ghost"
                onClick={() => {
                  setEscalations((prev) => prev.map((row) => (row.id === e.id ? { ...row, open: false } : row)));
                }}
              >
                Mark Resolved
              </button>
            ) : null}
          </li>
        ))}
      </ul>

      <div className="st-section-head" style={{ marginTop: '1.25rem' }}>
        <h2>Shift Handover</h2>
      </div>
      <label className="st-field">
        <span>Shift note</span>
        <textarea
          value={note}
          onChange={(e) => {
            setNote(e.target.value);
          }}
        />
      </label>
      <button
        type="button"
        className="st-btn st-btn--primary st-btn--block"
        onClick={() => {
          try {
            window.localStorage.setItem('eastside-shift-note', note);
          } catch {
            /* ignore */
          }
          setPosted(true);
        }}
      >
        Post Shift Update
      </button>
      {posted ? <p className="st-banner st-banner--muted">Shift note saved locally on this device.</p> : null}

      <div className="st-chip-row" style={{ marginTop: '1rem' }}>
        <Link className="st-chip" href="/assistant">
          FAQ Assistant
        </Link>
        <Link className="st-chip" href="/calendar">
          Legacy Calendar
        </Link>
      </div>
    </AppShell>
  );
}
