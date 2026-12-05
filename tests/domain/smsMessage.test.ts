import { describe, expect, it } from 'vitest';
import * as fc from 'fast-check';
import { buildBookingSms, isValidE164, normalizeE164 } from '../../src/domain/smsMessage';

describe('normalizeE164 / isValidE164', () => {
  it('accepts E.164 and strips common separators', () => {
    expect(normalizeE164('+1 (555) 123-4567')).toBe('+15551234567');
    expect(isValidE164('+972501234567')).toBe(true);
    expect(isValidE164('0551234567')).toBe(false);
    expect(isValidE164('+0123')).toBe(false);
  });

  it('never accepts numbers without a leading + (property)', () => {
    fc.assert(
      fc.property(fc.integer({ min: 10000000, max: 999999999999 }), (digits) => {
        expect(isValidE164(String(digits))).toBe(false);
      }),
    );
  });
});

describe('buildBookingSms', () => {
  it('builds confirmation and reminder bodies', () => {
    const confirmation = buildBookingSms({
      kind: 'confirmation',
      toPhone: '+15551234567',
      courtName: 'Court A',
      startsAt: new Date('2026-12-05T18:00:00.000Z'),
      endsAt: new Date('2026-12-05T19:00:00.000Z'),
      title: 'Pickup run',
    });
    expect(confirmation.ok).toBe(true);
    if (!confirmation.ok) {
      return;
    }
    expect(confirmation.to).toBe('+15551234567');
    expect(confirmation.body).toContain('Confirmed');
    expect(confirmation.body).toContain('Court A');
    expect(confirmation.body).toContain('2026-12-05 18:00–19:00 UTC');

    const reminder = buildBookingSms({
      kind: 'reminder',
      toPhone: '+15551234567',
      courtName: 'Court A',
      startsAt: new Date('2026-12-05T18:00:00.000Z'),
      endsAt: new Date('2026-12-05T19:00:00.000Z'),
      sessionType: 'pickup',
    });
    expect(reminder.ok).toBe(true);
    if (reminder.ok) {
      expect(reminder.body).toContain('Reminder');
      expect(reminder.body).toContain('Pickup');
    }
  });

  it('rejects bad phones and ranges', () => {
    const badPhone = buildBookingSms({
      kind: 'confirmation',
      toPhone: '555',
      courtName: 'Court A',
      startsAt: new Date('2026-12-05T18:00:00.000Z'),
      endsAt: new Date('2026-12-05T19:00:00.000Z'),
    });
    expect(badPhone.ok).toBe(false);
    if (!badPhone.ok) {
      expect(badPhone.code).toBe('INVALID_PHONE');
    }

    const badRange = buildBookingSms({
      kind: 'confirmation',
      toPhone: '+15551234567',
      courtName: 'Court A',
      startsAt: new Date('2026-12-05T19:00:00.000Z'),
      endsAt: new Date('2026-12-05T18:00:00.000Z'),
    });
    expect(badRange.ok).toBe(false);
    if (!badRange.ok) {
      expect(badRange.code).toBe('INVALID_RANGE');
    }
  });
});
