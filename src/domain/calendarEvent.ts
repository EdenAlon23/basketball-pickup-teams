/**
 * Pure Google Calendar event payload builders for facility reservations (spec-v2 §2.4).
 * Services POST these bodies when Google Calendar env is configured.
 */

export type ReservationCalendarInput = {
  id: string;
  title: string | null;
  startsAt: Date;
  endsAt: Date;
  sessionType: 'facility' | 'pickup';
  courtName: string;
  locationNotes?: string | null;
  status: 'active' | 'cancelled';
};

/** Google Calendar API v3 Event resource (subset we send). */
export type GoogleCalendarEventBody = {
  summary: string;
  description: string;
  location: string;
  start: { dateTime: string; timeZone: string };
  end: { dateTime: string; timeZone: string };
  status: 'confirmed' | 'cancelled';
  extendedProperties: {
    private: {
      pickupTeamsReservationId: string;
    };
  };
};

export type CalendarEventBuildResult =
  { ok: true; event: GoogleCalendarEventBody } | { ok: false; code: 'INVALID_RANGE'; message: string };

const DEFAULT_TIME_ZONE = 'UTC';

/**
 * Build a Calendar API event body from a reservation + court label.
 * Uses UTC timestamps; callers may override timeZone.
 */
export function buildGoogleCalendarEvent(
  input: ReservationCalendarInput,
  options: { timeZone?: string } = {},
): CalendarEventBuildResult {
  if (!(input.startsAt.getTime() < input.endsAt.getTime())) {
    return { ok: false, code: 'INVALID_RANGE', message: 'startsAt must be before endsAt' };
  }

  const timeZone = options.timeZone?.trim() || DEFAULT_TIME_ZONE;
  const sessionLabel = input.sessionType === 'pickup' ? 'Pickup' : 'Facility';
  const summaryBase = input.title?.trim() || `${sessionLabel} booking`;
  const summary = `${summaryBase} · ${input.courtName}`;
  const location = [input.courtName, input.locationNotes?.trim()].filter(Boolean).join(' — ');

  const description = [
    `Pickup Teams reservation ${input.id}`,
    `Court: ${input.courtName}`,
    `Session: ${input.sessionType}`,
  ].join('\n');

  return {
    ok: true,
    event: {
      summary,
      description,
      location,
      start: { dateTime: input.startsAt.toISOString(), timeZone },
      end: { dateTime: input.endsAt.toISOString(), timeZone },
      status: input.status === 'cancelled' ? 'cancelled' : 'confirmed',
      extendedProperties: {
        private: {
          pickupTeamsReservationId: input.id,
        },
      },
    },
  };
}
