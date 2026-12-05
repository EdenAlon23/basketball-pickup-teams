import { describe, expect, it } from 'vitest';
import { readTwilioSmsConfig, sendBookingSms } from '../../src/services/twilioSms';

describe('readTwilioSmsConfig', () => {
  it('returns null when any Twilio secret is missing', () => {
    expect(readTwilioSmsConfig({})).toBeNull();
    expect(
      readTwilioSmsConfig({
        TWILIO_ACCOUNT_SID: 'ACxx',
        TWILIO_AUTH_TOKEN: 'token',
      }),
    ).toBeNull();
  });

  it('reads a complete config', () => {
    expect(
      readTwilioSmsConfig({
        TWILIO_ACCOUNT_SID: 'ACxx',
        TWILIO_AUTH_TOKEN: 'token',
        TWILIO_FROM_NUMBER: '+15550001111',
      }),
    ).toEqual({
      accountSid: 'ACxx',
      authToken: 'token',
      fromNumber: '+15550001111',
    });
  });
});

describe('sendBookingSms', () => {
  it('returns NOT_CONFIGURED when secrets are missing', async () => {
    const result = await sendBookingSms(
      {
        kind: 'confirmation',
        toPhone: '+15551234567',
        courtName: 'Court A',
        startsAt: new Date('2026-12-05T18:00:00.000Z'),
        endsAt: new Date('2026-12-05T19:00:00.000Z'),
      },
      null,
    );
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.code).toBe('NOT_CONFIGURED');
      expect(result.message).toContain('TWILIO_');
    }
  });

  it('returns INVALID_INPUT for bad phone without calling Twilio', async () => {
    const result = await sendBookingSms(
      {
        kind: 'confirmation',
        toPhone: 'not-a-phone',
        courtName: 'Court A',
        startsAt: new Date('2026-12-05T18:00:00.000Z'),
        endsAt: new Date('2026-12-05T19:00:00.000Z'),
      },
      { accountSid: 'ACxx', authToken: 'token', fromNumber: '+15550001111' },
    );
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.code).toBe('INVALID_INPUT');
    }
  });
});
