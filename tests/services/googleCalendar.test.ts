import { describe, expect, it } from 'vitest';
import { readGoogleCalendarConfig, syncReservationToGoogleCalendar } from '../../src/services/googleCalendar';

describe('readGoogleCalendarConfig', () => {
  it('returns null when any OAuth secret is missing', () => {
    expect(readGoogleCalendarConfig({})).toBeNull();
    expect(
      readGoogleCalendarConfig({
        GOOGLE_CALENDAR_CLIENT_ID: 'id',
        GOOGLE_CALENDAR_CLIENT_SECRET: 'secret',
      }),
    ).toBeNull();
  });

  it('defaults calendar id to primary', () => {
    expect(
      readGoogleCalendarConfig({
        GOOGLE_CALENDAR_CLIENT_ID: 'id',
        GOOGLE_CALENDAR_CLIENT_SECRET: 'secret',
        GOOGLE_CALENDAR_REFRESH_TOKEN: 'refresh',
      }),
    ).toEqual({
      clientId: 'id',
      clientSecret: 'secret',
      refreshToken: 'refresh',
      calendarId: 'primary',
    });
  });
});

describe('syncReservationToGoogleCalendar', () => {
  it('returns NOT_CONFIGURED without calling Google when config is null', async () => {
    const result = await syncReservationToGoogleCalendar(
      {
        id: 'res-1',
        title: 'Run',
        startsAt: new Date('2026-12-05T18:00:00.000Z'),
        endsAt: new Date('2026-12-05T19:00:00.000Z'),
        sessionType: 'pickup',
        courtName: 'Court A',
        status: 'active',
      },
      { config: null },
    );
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.code).toBe('NOT_CONFIGURED');
      expect(result.message).toContain('GOOGLE_CALENDAR');
    }
  });
});
