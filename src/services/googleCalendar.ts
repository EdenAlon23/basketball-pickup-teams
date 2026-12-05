import {
  buildGoogleCalendarEvent,
  type GoogleCalendarEventBody,
  type ReservationCalendarInput,
} from '@/domain/calendarEvent';

export type GoogleCalendarConfig = {
  clientId: string;
  clientSecret: string;
  refreshToken: string;
  calendarId: string;
};

export type CalendarSyncResult =
  | { ok: true; eventId: string; htmlLink?: string }
  | { ok: false; code: 'NOT_CONFIGURED' | 'INVALID_INPUT' | 'SYNC_FAILED'; message: string };

export function readGoogleCalendarConfig(
  env: Record<string, string | undefined> = process.env,
): GoogleCalendarConfig | null {
  const clientId = env.GOOGLE_CALENDAR_CLIENT_ID?.trim() ?? '';
  const clientSecret = env.GOOGLE_CALENDAR_CLIENT_SECRET?.trim() ?? '';
  const refreshToken = env.GOOGLE_CALENDAR_REFRESH_TOKEN?.trim() ?? '';
  if (!clientId || !clientSecret || !refreshToken) {
    return null;
  }
  const calendarId = env.GOOGLE_CALENDAR_ID?.trim() || 'primary';
  return { clientId, clientSecret, refreshToken, calendarId };
}

type TokenResponse = { access_token?: string; error?: string; error_description?: string };

async function fetchAccessToken(config: GoogleCalendarConfig): Promise<string> {
  const body = new URLSearchParams({
    client_id: config.clientId,
    client_secret: config.clientSecret,
    refresh_token: config.refreshToken,
    grant_type: 'refresh_token',
  });
  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });
  const data = (await response.json()) as TokenResponse;
  if (!response.ok || !data.access_token) {
    throw new Error(data.error_description || data.error || `Token HTTP ${String(response.status)}`);
  }
  return data.access_token;
}

function encodeCalendarId(calendarId: string): string {
  return encodeURIComponent(calendarId);
}

/**
 * Create or update a Google Calendar event for a reservation.
 * When `existingEventId` is set, PATCHes that event; otherwise POSTs a new one.
 */
export async function syncReservationToGoogleCalendar(
  reservation: ReservationCalendarInput,
  options: {
    existingEventId?: string | null;
    timeZone?: string;
    config?: GoogleCalendarConfig | null;
  } = {},
): Promise<CalendarSyncResult> {
  const config = options.config === undefined ? readGoogleCalendarConfig() : options.config;
  if (!config) {
    return {
      ok: false,
      code: 'NOT_CONFIGURED',
      message:
        'Google Calendar is not configured. Set GOOGLE_CALENDAR_CLIENT_ID, GOOGLE_CALENDAR_CLIENT_SECRET, and GOOGLE_CALENDAR_REFRESH_TOKEN (see .env.example).',
    };
  }

  const built = buildGoogleCalendarEvent(reservation, options.timeZone ? { timeZone: options.timeZone } : {});
  if (!built.ok) {
    return { ok: false, code: 'INVALID_INPUT', message: built.message };
  }

  try {
    const accessToken = await fetchAccessToken(config);
    const existing = options.existingEventId?.trim();
    if (existing) {
      return await patchEvent(config, accessToken, existing, built.event);
    }
    return await createEvent(config, accessToken, built.event);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Calendar sync failed';
    return { ok: false, code: 'SYNC_FAILED', message };
  }
}

async function createEvent(
  config: GoogleCalendarConfig,
  accessToken: string,
  event: GoogleCalendarEventBody,
): Promise<CalendarSyncResult> {
  const url = `https://www.googleapis.com/calendar/v3/calendars/${encodeCalendarId(config.calendarId)}/events`;
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(event),
  });
  const data: unknown = await response.json();
  if (!response.ok) {
    throw new Error(extractGoogleError(data) || `Calendar create HTTP ${String(response.status)}`);
  }
  return parseEventResponse(data);
}

async function patchEvent(
  config: GoogleCalendarConfig,
  accessToken: string,
  eventId: string,
  event: GoogleCalendarEventBody,
): Promise<CalendarSyncResult> {
  const url = `https://www.googleapis.com/calendar/v3/calendars/${encodeCalendarId(config.calendarId)}/events/${encodeURIComponent(eventId)}`;
  const response = await fetch(url, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(event),
  });
  const data: unknown = await response.json();
  if (!response.ok) {
    throw new Error(extractGoogleError(data) || `Calendar patch HTTP ${String(response.status)}`);
  }
  return parseEventResponse(data);
}

function parseEventResponse(data: unknown): CalendarSyncResult {
  if (typeof data !== 'object' || data === null) {
    throw new Error('Calendar response missing event id');
  }
  const record = data as Record<string, unknown>;
  const id = record.id;
  if (typeof id !== 'string' || !id) {
    throw new Error('Calendar response missing event id');
  }
  const htmlLink = record.htmlLink;
  if (typeof htmlLink === 'string' && htmlLink) {
    return { ok: true, eventId: id, htmlLink };
  }
  return { ok: true, eventId: id };
}

function extractGoogleError(data: unknown): string | null {
  if (typeof data !== 'object' || data === null || !('error' in data)) {
    return null;
  }
  const err = (data as Record<string, unknown>).error;
  if (typeof err === 'object' && err !== null) {
    const message = (err as Record<string, unknown>).message;
    if (typeof message === 'string') {
      return message;
    }
  }
  if (typeof err === 'string') {
    return err;
  }
  return null;
}

/** Delete a calendar event (used when a reservation is cancelled). */
export async function deleteGoogleCalendarEvent(
  eventId: string,
  config: GoogleCalendarConfig | null = readGoogleCalendarConfig(),
): Promise<CalendarSyncResult> {
  if (!config) {
    return {
      ok: false,
      code: 'NOT_CONFIGURED',
      message:
        'Google Calendar is not configured. Set GOOGLE_CALENDAR_CLIENT_ID, GOOGLE_CALENDAR_CLIENT_SECRET, and GOOGLE_CALENDAR_REFRESH_TOKEN.',
    };
  }
  const id = eventId.trim();
  if (!id) {
    return { ok: false, code: 'INVALID_INPUT', message: 'eventId is required' };
  }

  try {
    const accessToken = await fetchAccessToken(config);
    const url = `https://www.googleapis.com/calendar/v3/calendars/${encodeCalendarId(config.calendarId)}/events/${encodeURIComponent(id)}`;
    const response = await fetch(url, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (response.status === 204 || response.status === 200 || response.status === 410) {
      return { ok: true, eventId: id };
    }
    const data: unknown = await response.json().catch(() => null);
    throw new Error(extractGoogleError(data) || `Calendar delete HTTP ${String(response.status)}`);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Calendar delete failed';
    return { ok: false, code: 'SYNC_FAILED', message };
  }
}
