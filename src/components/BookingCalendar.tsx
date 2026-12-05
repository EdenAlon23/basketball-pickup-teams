'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { CourtLocation } from '@/components/CourtLocation';

type MapsLinks = {
  openUrl: string;
  embedUrl: string | null;
  query: string;
};

type Court = {
  id: string;
  name: string;
  active: boolean;
  isOutdoor: boolean;
  locationNotes: string | null;
  maps: MapsLinks | null;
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
  googleCalendarEventId: string | null;
};

type MeResponse = {
  role: 'staff' | 'customer';
  displayName: string | null;
  phoneE164: string | null;
  smsOptIn: boolean;
};

type WeatherAdvisory = {
  level: 'none' | 'caution' | 'severe';
  message: string;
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
  const [smsOptIn, setSmsOptIn] = useState(false);
  const [phoneE164, setPhoneE164] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [courtName, setCourtName] = useState('');
  const [courtOutdoor, setCourtOutdoor] = useState(false);
  const [courtNotes, setCourtNotes] = useState('');
  const [groupName, setGroupName] = useState('');
  const [weather, setWeather] = useState<WeatherAdvisory | null>(null);
  const [weatherNote, setWeatherNote] = useState<string | null>(null);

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

  const outdoorCourts = useMemo(() => courts.filter((c) => c.isOutdoor && c.active), [courts]);

  const loadWeather = useCallback(
    async (courtList: Court[]) => {
      const outdoor = courtList.find((c) => c.isOutdoor && c.active);
      if (!outdoor) {
        setWeather(null);
        setWeatherNote(null);
        return;
      }
      try {
        const response = await fetch(
          `/api/weather?day=${encodeURIComponent(day)}&courtId=${encodeURIComponent(outdoor.id)}`,
        );
        const data: unknown = await response.json();
        if (response.status === 503) {
          setWeather(null);
          setWeatherNote('Weather advisory unavailable (set FACILITY_LAT / FACILITY_LNG).');
          return;
        }
        if (!response.ok) {
          setWeather(null);
          setWeatherNote(errorMessageFromBody(data, response.status));
          return;
        }
        const advisory =
          typeof data === 'object' && data !== null && 'advisory' in data
            ? (Reflect.get(data, 'advisory') as WeatherAdvisory)
            : null;
        setWeather(advisory);
        setWeatherNote(null);
      } catch (err) {
        setWeather(null);
        setWeatherNote(err instanceof Error ? err.message : 'Weather fetch failed');
      }
    },
    [day],
  );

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
    setSmsOptIn(me.smsOptIn);
    setPhoneE164(me.phoneE164 ?? '');
    setCourts(courtsRes.courts);
    setGroups(groupsRes.groups);
    setReservations(reservationsRes.reservations);
    setFormCourtId((current) => current || courtsRes.courts[0]?.id || '');
    setFormGroupId((current) => current || groupsRes.groups[0]?.id || '');
    if (me.role === 'customer') {
      setFormPartyType('individual');
    }
    await loadWeather(courtsRes.courts);
  }, [day, loadWeather]);

  useEffect(() => {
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
    setInfo(null);
    try {
      const payload: Record<string, unknown> = {
        name: courtName,
        isOutdoor: courtOutdoor,
      };
      if (courtNotes.trim()) {
        payload.locationNotes = courtNotes.trim();
      }
      await readJson(
        await fetch('/api/courts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }),
      );
      setCourtName('');
      setCourtNotes('');
      setCourtOutdoor(false);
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

  async function onSaveSmsPrefs(event: { preventDefault(): void }) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setInfo(null);
    try {
      await readJson(
        await fetch('/api/me', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            phoneE164: phoneE164.trim() || null,
            smsOptIn,
          }),
        }),
      );
      setInfo('SMS preferences saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save SMS preferences');
    } finally {
      setBusy(false);
    }
  }

  async function onCreateReservation(event: { preventDefault(): void }) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setInfo(null);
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

      const created = await readJson<{ reservation: Reservation }>(
        await fetch('/api/reservations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }),
      );
      setFormTitle('');

      // Best-effort calendar sync + confirmation SMS when secrets exist.
      const syncRes = await fetch(`/api/reservations/${created.reservation.id}/calendar-sync`, {
        method: 'POST',
      });
      if (syncRes.ok) {
        setInfo('Booking created and synced to Google Calendar.');
      } else if (syncRes.status === 503) {
        setInfo('Booking created. Google Calendar not configured (optional).');
      }

      if (smsOptIn && phoneE164.trim()) {
        const smsRes = await fetch(`/api/reservations/${created.reservation.id}/sms`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ kind: 'confirmation' }),
        });
        if (smsRes.ok) {
          setInfo((prev) => `${prev ?? 'Booking created.'} SMS confirmation sent.`);
        }
      }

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

  async function onSyncCalendar(id: string) {
    setBusy(true);
    setError(null);
    setInfo(null);
    try {
      await readJson(await fetch(`/api/reservations/${id}/calendar-sync`, { method: 'POST' }));
      setInfo('Synced to Google Calendar.');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Calendar sync failed');
    } finally {
      setBusy(false);
    }
  }

  async function onSendSms(id: string, kind: 'confirmation' | 'reminder') {
    setBusy(true);
    setError(null);
    setInfo(null);
    try {
      await readJson(
        await fetch(`/api/reservations/${id}/sms`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ kind }),
        }),
      );
      setInfo(`SMS ${kind} sent.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'SMS send failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="calendar">
      <header className="calendar-header page-header">
        <p className="eyebrow">Facility ops</p>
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

      {weather && weather.level !== 'none' ? (
        <p className={`banner ${weather.level === 'severe' ? 'error' : 'caution'}`} role="status">
          {weather.message}
        </p>
      ) : null}
      {weatherNote ? (
        <p className="banner muted-banner" role="status">
          {weatherNote}
        </p>
      ) : null}
      {outdoorCourts.length === 0 && !weatherNote ? (
        <p className="banner muted-banner" role="status">
          No outdoor courts yet — weather advisories appear when an outdoor court is configured.
        </p>
      ) : null}

      {error ? (
        <p className="banner error" role="alert">
          {error}
        </p>
      ) : null}
      {info ? (
        <p className="banner success" role="status">
          {info}
        </p>
      ) : null}

      <section className="panel" aria-labelledby="facility-map-heading">
        <h2 id="facility-map-heading">Facility courts</h2>
        {courts.length === 0 ? (
          <p className="muted">No courts yet.</p>
        ) : (
          <ul className="court-location-list">
            {courts.map((court) => (
              <li key={court.id}>
                <CourtLocation
                  name={court.name}
                  locationNotes={court.locationNotes}
                  isOutdoor={court.isOutdoor}
                  maps={court.maps}
                />
              </li>
            ))}
          </ul>
        )}
      </section>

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
                    {row.googleCalendarEventId ? ' · on calendar' : ''}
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
                      void onSyncCalendar(row.id);
                    }}
                  >
                    Sync calendar
                  </button>
                  <button
                    type="button"
                    className="ghost"
                    disabled={busy}
                    onClick={() => {
                      void onSendSms(row.id, 'reminder');
                    }}
                  >
                    SMS reminder
                  </button>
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
        <form className="stack-form interact-surface" onSubmit={(event) => void onCreateReservation(event)}>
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
                  {court.isOutdoor ? ' (outdoor)' : ''}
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

      <section className="panel" aria-labelledby="sms-prefs-heading">
        <h2 id="sms-prefs-heading">SMS notifications</h2>
        <form className="stack-form interact-surface" onSubmit={(event) => void onSaveSmsPrefs(event)}>
          <label className="field">
            <span>Phone (E.164)</span>
            <input
              type="tel"
              value={phoneE164}
              onChange={(event) => {
                setPhoneE164(event.target.value);
              }}
              placeholder="+15551234567"
            />
          </label>
          <label className="field checkbox-field">
            <input
              type="checkbox"
              checked={smsOptIn}
              onChange={(event) => {
                setSmsOptIn(event.target.checked);
              }}
            />
            <span>Opt in to booking confirmation / reminder SMS</span>
          </label>
          <button type="submit" disabled={busy}>
            Save SMS prefs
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
            <label className="field">
              <span>Location notes (Maps query)</span>
              <input
                type="text"
                value={courtNotes}
                onChange={(event) => {
                  setCourtNotes(event.target.value);
                }}
                placeholder="North park, Tel Aviv"
              />
            </label>
            <label className="field checkbox-field">
              <input
                type="checkbox"
                checked={courtOutdoor}
                onChange={(event) => {
                  setCourtOutdoor(event.target.checked);
                }}
              />
              <span>Outdoor (weather advisory)</span>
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
