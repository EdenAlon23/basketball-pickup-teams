'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';

type Court = {
  id: string;
  name: string;
  active: boolean;
};

type Group = {
  id: string;
  name: string;
};

type Reservation = {
  id: string;
  courtId: string;
  partyType: 'group' | 'individual';
  groupId: string | null;
  individualId: string | null;
  startsAt: string;
  endsAt: string;
  sessionType: 'facility' | 'pickup';
  status: 'active' | 'cancelled';
  title: string | null;
};

type MeResponse = {
  role: 'staff' | 'customer';
  displayName: string | null;
};

function todayUtcDay(): string {
  return new Date().toISOString().slice(0, 10);
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'UTC',
    hour12: false,
  });
}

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

/** Mobile-first day list of court bookings plus create form (facility calendar vertical slice). */
export function BookingCalendar() {
  const router = useRouter();
  const [day, setDay] = useState(todayUtcDay);
  const [courts, setCourts] = useState<Court[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [role, setRole] = useState<'staff' | 'customer' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [courtName, setCourtName] = useState('');
  const [groupName, setGroupName] = useState('');

  const [formCourtId, setFormCourtId] = useState('');
  const [formStart, setFormStart] = useState('18:00');
  const [formEnd, setFormEnd] = useState('19:00');
  const [formTitle, setFormTitle] = useState('');
  const [formPartyType, setFormPartyType] = useState<'individual' | 'group'>('individual');
  const [formGroupId, setFormGroupId] = useState('');
  const [formSessionType, setFormSessionType] = useState<'facility' | 'pickup'>('facility');

  const courtNameById = useMemo(() => {
    const map = new Map<string, string>();
    for (const court of courts) {
      map.set(court.id, court.name);
    }
    return map;
  }, [courts]);

  const load = useCallback(async () => {
    setError(null);
    const [me, courtsRes, groupsRes, reservationsRes] = await Promise.all([
      fetch('/api/me').then((r) => readJson<MeResponse>(r)),
      fetch('/api/courts').then((r) => readJson<{ courts: Court[] }>(r)),
      fetch('/api/groups').then((r) => readJson<{ groups: Group[] }>(r)),
      fetch(`/api/reservations?day=${encodeURIComponent(day)}`).then((r) =>
        readJson<{ reservations: Reservation[] }>(r),
      ),
    ]);
    setRole(me.role);
    setCourts(courtsRes.courts);
    setGroups(groupsRes.groups);
    setReservations(reservationsRes.reservations);
    setFormCourtId((current) => current || courtsRes.courts[0]?.id || '');
    setFormGroupId((current) => current || groupsRes.groups[0]?.id || '');
    if (me.role === 'customer') {
      setFormPartyType('individual');
    }
  }, [day]);

  useEffect(() => {
    // Defer so the effect only subscribes/schedules; state updates land in the async turn.
    const handle = window.setTimeout(() => {
      void load().catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'Failed to load calendar');
      });
    }, 0);
    return () => {
      window.clearTimeout(handle);
    };
  }, [load]);

  const visibleReservations = reservations.filter((row) => row.status === 'active');

  async function onCreateCourt(event: { preventDefault(): void }) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await readJson(
        await fetch('/api/courts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: courtName }),
        }),
      );
      setCourtName('');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create court');
    } finally {
      setBusy(false);
    }
  }

  async function onCreateGroup(event: { preventDefault(): void }) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await readJson(
        await fetch('/api/groups', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: groupName }),
        }),
      );
      setGroupName('');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create group');
    } finally {
      setBusy(false);
    }
  }

  async function onCreateReservation(event: { preventDefault(): void }) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const startsAt = new Date(`${day}T${formStart}:00.000Z`).toISOString();
      const endsAt = new Date(`${day}T${formEnd}:00.000Z`).toISOString();
      const payload: Record<string, string> = {
        courtId: formCourtId,
        startsAt,
        endsAt,
        partyType: formPartyType,
        sessionType: formSessionType,
      };
      if (formTitle.trim()) {
        payload.title = formTitle.trim();
      }
      if (formPartyType === 'group') {
        payload.groupId = formGroupId;
      }

      await readJson(
        await fetch('/api/reservations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }),
      );
      setFormTitle('');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create booking');
    } finally {
      setBusy(false);
    }
  }

  async function onCancel(id: string) {
    setBusy(true);
    setError(null);
    try {
      await readJson(await fetch(`/api/reservations/${id}`, { method: 'DELETE' }));
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not cancel booking');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="calendar">
      <header className="calendar-header">
        <h1>Court calendar</h1>
        <p>Bookings for one UTC day. Overlaps on the same court are rejected.</p>
      </header>

      <label className="field">
        <span>Day (UTC)</span>
        <input
          type="date"
          value={day}
          onChange={(event) => {
            setDay(event.target.value);
          }}
        />
      </label>

      {error ? (
        <p className="banner error" role="alert">
          {error}
        </p>
      ) : null}

      <section className="panel" aria-labelledby="bookings-heading">
        <h2 id="bookings-heading">Bookings</h2>
        {visibleReservations.length === 0 ? (
          <p className="muted">No active bookings this day.</p>
        ) : (
          <ul className="booking-list">
            {visibleReservations.map((row) => (
              <li key={row.id}>
                <div>
                  <strong>
                    {formatTime(row.startsAt)}–{formatTime(row.endsAt)} UTC
                  </strong>
                  <span className="muted">
                    {' '}
                    · {courtNameById.get(row.courtId) ?? 'Court'} · {row.partyType}
                    {row.sessionType === 'pickup' ? ' · pickup' : ''}
                    {row.title ? ` · ${row.title}` : ''}
                  </span>
                </div>
                <div className="booking-actions">
                  {row.sessionType === 'pickup' ? (
                    <button
                      type="button"
                      className="ghost"
                      disabled={busy}
                      onClick={() => {
                        void (async () => {
                          setBusy(true);
                          setError(null);
                          try {
                            const data = await readJson<{ game: { id: string } }>(
                              await fetch('/api/games', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ reservationId: row.id }),
                              }),
                            );
                            router.push(`/games/${data.game.id}`);
                          } catch (err) {
                            setError(err instanceof Error ? err.message : 'Could not open game');
                            setBusy(false);
                          }
                        })();
                      }}
                    >
                      Box score
                    </button>
                  ) : null}
                  <button
                    type="button"
                    className="ghost"
                    disabled={busy}
                    onClick={() => {
                      void onCancel(row.id);
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="panel" aria-labelledby="create-booking-heading">
        <h2 id="create-booking-heading">Create booking</h2>
        <form className="stack-form" onSubmit={(event) => void onCreateReservation(event)}>
          <label className="field">
            <span>Court</span>
            <select
              required
              value={formCourtId}
              onChange={(event) => {
                setFormCourtId(event.target.value);
              }}
            >
              {courts.length === 0 ? <option value="">No courts yet</option> : null}
              {courts.map((court) => (
                <option key={court.id} value={court.id}>
                  {court.name}
                </option>
              ))}
            </select>
          </label>

          <div className="field-row">
            <label className="field">
              <span>Start (UTC)</span>
              <input
                type="time"
                required
                value={formStart}
                onChange={(event) => {
                  setFormStart(event.target.value);
                }}
              />
            </label>
            <label className="field">
              <span>End (UTC)</span>
              <input
                type="time"
                required
                value={formEnd}
                onChange={(event) => {
                  setFormEnd(event.target.value);
                }}
              />
            </label>
          </div>

          <label className="field">
            <span>Title (optional)</span>
            <input
              type="text"
              value={formTitle}
              onChange={(event) => {
                setFormTitle(event.target.value);
              }}
              placeholder="Pickup run"
            />
          </label>

          <label className="field">
            <span>Session type</span>
            <select
              value={formSessionType}
              onChange={(event) => {
                setFormSessionType(event.target.value as 'facility' | 'pickup');
              }}
            >
              <option value="facility">Facility</option>
              <option value="pickup">Pickup</option>
            </select>
          </label>

          {role === 'staff' ? (
            <label className="field">
              <span>Party</span>
              <select
                value={formPartyType}
                onChange={(event) => {
                  setFormPartyType(event.target.value as 'individual' | 'group');
                }}
              >
                <option value="individual">Individual (self)</option>
                <option value="group">Group</option>
              </select>
            </label>
          ) : (
            <p className="muted">Customers book as themselves (individual).</p>
          )}

          {role === 'staff' && formPartyType === 'group' ? (
            <label className="field">
              <span>Group</span>
              <select
                required
                value={formGroupId}
                onChange={(event) => {
                  setFormGroupId(event.target.value);
                }}
              >
                {groups.length === 0 ? <option value="">No groups yet</option> : null}
                {groups.map((group) => (
                  <option key={group.id} value={group.id}>
                    {group.name}
                  </option>
                ))}
              </select>
            </label>
          ) : null}

          <button type="submit" disabled={busy || !formCourtId}>
            Book court
          </button>
        </form>
      </section>

      {role === 'staff' ? (
        <section className="panel" aria-labelledby="staff-setup-heading">
          <h2 id="staff-setup-heading">Staff setup</h2>
          <form className="stack-form" onSubmit={(event) => void onCreateCourt(event)}>
            <label className="field">
              <span>New court</span>
              <input
                type="text"
                required
                value={courtName}
                onChange={(event) => {
                  setCourtName(event.target.value);
                }}
                placeholder="Court A"
              />
            </label>
            <button type="submit" disabled={busy}>
              Add court
            </button>
          </form>
          <form className="stack-form" onSubmit={(event) => void onCreateGroup(event)}>
            <label className="field">
              <span>New group</span>
              <input
                type="text"
                required
                value={groupName}
                onChange={(event) => {
                  setGroupName(event.target.value);
                }}
                placeholder="Tuesday regulars"
              />
            </label>
            <button type="submit" disabled={busy}>
              Add group
            </button>
          </form>
        </section>
      ) : null}
    </div>
  );
}
