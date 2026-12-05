'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AppShell } from './AppShell';
import { DEMO_RENTALS, type DemoRental } from './demo-data';

type Filter = 'all' | 'active' | 'upcoming' | 'completed';

function formatWindow(startsAt: string, endsAt: string): string {
  const start = new Date(startsAt);
  const end = new Date(endsAt);
  const opts: Intl.DateTimeFormatOptions = { hour: '2-digit', minute: '2-digit' };
  return `${start.toLocaleTimeString([], opts)} – ${end.toLocaleTimeString([], opts)}`;
}

function durationLabel(startsAt: string, endsAt: string): string {
  const ms = new Date(endsAt).getTime() - new Date(startsAt).getTime();
  const mins = Math.max(0, Math.round(ms / 60000));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) {
    return `${String(m)}m`;
  }
  if (m === 0) {
    return `${String(h)}h`;
  }
  return `${String(h)}h ${String(m)}m`;
}

function buildDayStrip(anchor: Date): { key: string; label: string; day: string; date: Date }[] {
  const start = new Date(anchor);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - 1);
  return Array.from({ length: 5 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return {
      key: d.toISOString().slice(0, 10),
      label: d.toLocaleDateString(undefined, { weekday: 'short' }).toUpperCase(),
      day: d.toLocaleDateString(undefined, { day: '2-digit' }),
      date: d,
    };
  });
}

function classifyReservation(startsAt: string, endsAt: string, status: string): DemoRental['status'] {
  if (status === 'cancelled') {
    return 'completed';
  }
  const now = Date.now();
  const start = new Date(startsAt).getTime();
  const end = new Date(endsAt).getTime();
  if (now >= start && now <= end) {
    return 'active';
  }
  if (now < start) {
    return 'upcoming';
  }
  return 'completed';
}

export function RentalLogView() {
  const [selectedDay, setSelectedDay] = useState(() => new Date().toISOString().slice(0, 10));
  const [filter, setFilter] = useState<Filter>('all');
  const [rentals, setRentals] = useState<DemoRental[]>(DEMO_RENTALS);
  const [usingDemo, setUsingDemo] = useState(true);
  const [isStaff, setIsStaff] = useState(false);
  const days = useMemo(() => buildDayStrip(new Date(selectedDay)), [selectedDay]);
  const monthLabel = useMemo(() => {
    const d = new Date(selectedDay);
    return d.toLocaleDateString(undefined, { month: 'short', year: 'numeric' }).toUpperCase();
  }, [selectedDay]);

  const load = useCallback(async () => {
    try {
      const meRes = await fetch('/api/me');
      if (meRes.ok) {
        const me: unknown = await meRes.json();
        if (typeof me === 'object' && me !== null && Reflect.get(me, 'role') === 'staff') {
          setIsStaff(true);
        }
      }

      const [resRes, courtsRes, groupsRes] = await Promise.all([
        fetch(`/api/reservations?day=${encodeURIComponent(selectedDay)}`),
        fetch('/api/courts'),
        fetch('/api/groups'),
      ]);
      if (!resRes.ok) {
        setUsingDemo(true);
        setRentals(DEMO_RENTALS);
        return;
      }
      const resData: unknown = await resRes.json();
      const courtMap = new Map<string, string>();
      const groupMap = new Map<string, string>();
      if (courtsRes.ok) {
        const cData: unknown = await courtsRes.json();
        if (typeof cData === 'object' && cData !== null && Array.isArray(Reflect.get(cData, 'courts'))) {
          for (const row of Reflect.get(cData, 'courts') as { id: string; name: string }[]) {
            courtMap.set(row.id, row.name);
          }
        }
      }
      if (groupsRes.ok) {
        const gData: unknown = await groupsRes.json();
        if (typeof gData === 'object' && gData !== null && Array.isArray(Reflect.get(gData, 'groups'))) {
          for (const row of Reflect.get(gData, 'groups') as { id: string; name: string }[]) {
            groupMap.set(row.id, row.name);
          }
        }
      }

      if (typeof resData === 'object' && resData !== null && Array.isArray(Reflect.get(resData, 'reservations'))) {
        const rows = Reflect.get(resData, 'reservations') as {
          id: string;
          courtId: string;
          groupId?: string | null;
          individualId?: string | null;
          startsAt: string;
          endsAt: string;
          status: string;
          title?: string | null;
          partyType: string;
        }[];
        if (rows.length === 0) {
          setUsingDemo(true);
          setRentals(DEMO_RENTALS);
          return;
        }
        setUsingDemo(false);
        setRentals(
          rows.map((r) => ({
            id: r.id,
            booker: r.title?.trim() || (r.partyType === 'group' ? 'Group booking' : 'Individual'),
            group: (r.groupId && groupMap.get(r.groupId)) || (r.partyType === 'group' ? 'Group' : 'Walk-in'),
            courtName: courtMap.get(r.courtId) || 'Court',
            courtId: r.courtId,
            startsAt: r.startsAt,
            endsAt: r.endsAt,
            status: classifyReservation(r.startsAt, r.endsAt, r.status),
          })),
        );
        return;
      }
      setUsingDemo(true);
      setRentals(DEMO_RENTALS);
    } catch {
      setUsingDemo(true);
      setRentals(DEMO_RENTALS);
    }
  }, [selectedDay]);

  useEffect(() => {
    const handle = window.setTimeout(() => {
      void load();
    }, 0);
    return () => {
      window.clearTimeout(handle);
    };
  }, [load]);

  const filtered = rentals.filter((r) => (filter === 'all' ? true : r.status === filter));
  const counts = {
    all: rentals.length,
    active: rentals.filter((r) => r.status === 'active').length,
    upcoming: rentals.filter((r) => r.status === 'upcoming').length,
    completed: rentals.filter((r) => r.status === 'completed').length,
  };

  function bumpStatus(id: string, next: DemoRental['status']) {
    setRentals((prev) => prev.map((r) => (r.id === id ? { ...r, status: next } : r)));
  }

  async function endSession(rental: DemoRental) {
    bumpStatus(rental.id, 'completed');
    if (usingDemo || rental.id.startsWith('demo-')) {
      return;
    }
    try {
      await fetch(`/api/reservations/${rental.id}`, { method: 'DELETE' });
    } catch {
      /* UI already updated */
    }
  }

  return (
    <AppShell
      title="Rental Log"
      subtitle="Calendar schedule, booker names, and court durations."
      actions={
        isStaff || usingDemo ? (
          <Link className="st-pill st-pill--ghost" href="/staff">
            Staff Mode
          </Link>
        ) : (
          <Link className="st-pill st-pill--ghost" href="/calendar">
            Calendar
          </Link>
        )
      }
    >
      {usingDemo ? (
        <p className="st-banner st-banner--muted">Demo rentals — live Neon bookings appear when signed in.</p>
      ) : null}

      <p className="st-month-label">{monthLabel}</p>
      <div className="st-day-strip" role="listbox" aria-label="Day">
        {days.map((d) => (
          <button
            key={d.key}
            type="button"
            className="st-day"
            role="option"
            aria-selected={selectedDay === d.key}
            aria-pressed={selectedDay === d.key}
            onClick={() => {
              setSelectedDay(d.key);
            }}
          >
            {d.label}
            <strong>{d.day}</strong>
          </button>
        ))}
      </div>

      <div className="st-chip-row" role="toolbar" aria-label="Status filters">
        {(
          [
            ['all', `All (${String(counts.all)})`],
            ['active', 'Active'],
            ['upcoming', 'Upcoming'],
            ['completed', 'Completed'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            className="st-chip"
            aria-pressed={filter === key}
            onClick={() => {
              setFilter(key);
            }}
          >
            {label}
          </button>
        ))}
      </div>

      <ul className="st-rental-list">
        {filtered.map((r) => (
          <li key={r.id} className="st-rental-card">
            <div className="st-rental-top">
              <div>
                <h3>{r.booker}</h3>
                <p>{r.group}</p>
              </div>
              <span className={`st-badge st-badge--${r.status}`}>{r.status}</span>
            </div>
            <div className="st-rental-meta">
              <span>
                Court
                <strong>{r.courtName}</strong>
              </span>
              <span>
                Window
                <strong>{formatWindow(r.startsAt, r.endsAt)}</strong>
              </span>
              <span>
                Duration
                <strong>{durationLabel(r.startsAt, r.endsAt)}</strong>
              </span>
            </div>
            {r.status === 'active' ? (
              <button type="button" className="st-btn st-btn--ghost" onClick={() => void endSession(r)}>
                End Session
              </button>
            ) : null}
            {r.status === 'upcoming' ? (
              <button
                type="button"
                className="st-btn st-btn--primary"
                onClick={() => {
                  bumpStatus(r.id, 'active');
                }}
              >
                Check In
              </button>
            ) : null}
          </li>
        ))}
      </ul>
    </AppShell>
  );
}
