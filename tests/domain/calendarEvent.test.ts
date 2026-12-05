import { describe, expect, it } from 'vitest';
import { buildGoogleCalendarEvent } from '../../src/domain/calendarEvent';

describe('buildGoogleCalendarEvent', () => {
  const base = {
    id: 'res-1',
    title: 'Tuesday run',
    startsAt: new Date('2026-12-05T18:00:00.000Z'),
    endsAt: new Date('2026-12-05T19:00:00.000Z'),
    sessionType: 'pickup' as const,
    courtName: 'Court A',
    locationNotes: 'North wing',
    status: 'active' as const,
  };

  it('builds a confirmed event with reservation linkage', () => {
    const result = buildGoogleCalendarEvent(base);
    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }
    expect(result.event.summary).toBe('Tuesday run · Court A');
    expect(result.event.location).toBe('Court A — North wing');
    expect(result.event.start.dateTime).toBe('2026-12-05T18:00:00.000Z');
    expect(result.event.end.timeZone).toBe('UTC');
    expect(result.event.status).toBe('confirmed');
    expect(result.event.extendedProperties.private.pickupTeamsReservationId).toBe('res-1');
    expect(result.event.description).toContain('pickup');
  });

  it('marks cancelled reservations and falls back to session label', () => {
    const result = buildGoogleCalendarEvent({
      ...base,
      title: null,
      status: 'cancelled',
      sessionType: 'facility',
    });
    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }
    expect(result.event.summary).toBe('Facility booking · Court A');
    expect(result.event.status).toBe('cancelled');
  });

  it('rejects invalid ranges', () => {
    const result = buildGoogleCalendarEvent({
      ...base,
      startsAt: new Date('2026-12-05T19:00:00.000Z'),
      endsAt: new Date('2026-12-05T18:00:00.000Z'),
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.code).toBe('INVALID_RANGE');
    }
  });
});
