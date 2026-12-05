/**
 * Pure SMS message builders and phone checks for booking notifications (spec-v2 §2.4).
 * Twilio I/O lives in services; this module stays side-effect free.
 */

export type SmsKind = 'confirmation' | 'reminder';

export type BookingSmsInput = {
  kind: SmsKind;
  toPhone: string;
  courtName: string;
  startsAt: Date;
  endsAt: Date;
  title?: string | null;
  sessionType?: 'facility' | 'pickup';
};

export type BookingSmsBuildResult =
  { ok: true; to: string; body: string } | { ok: false; code: 'INVALID_PHONE' | 'INVALID_RANGE'; message: string };

/** E.164: + and 8–15 digits total (country code + subscriber). */
const E164 = /^\+[1-9]\d{7,14}$/;

export function normalizeE164(raw: string): string | null {
  const trimmed = raw.trim().replace(/[\s()-]/g, '');
  if (!E164.test(trimmed)) {
    return null;
  }
  return trimmed;
}

export function isValidE164(raw: string): boolean {
  return normalizeE164(raw) !== null;
}

function formatUtcWindow(startsAt: Date, endsAt: Date): string {
  const day = startsAt.toISOString().slice(0, 10);
  const start = startsAt.toISOString().slice(11, 16);
  const end = endsAt.toISOString().slice(11, 16);
  return `${day} ${start}–${end} UTC`;
}

/**
 * Build confirmation or reminder SMS body for a booking.
 */
export function buildBookingSms(input: BookingSmsInput): BookingSmsBuildResult {
  const to = normalizeE164(input.toPhone);
  if (!to) {
    return {
      ok: false,
      code: 'INVALID_PHONE',
      message: 'Phone must be E.164 (e.g. +15551234567)',
    };
  }
  if (!(input.startsAt.getTime() < input.endsAt.getTime())) {
    return { ok: false, code: 'INVALID_RANGE', message: 'startsAt must be before endsAt' };
  }

  const when = formatUtcWindow(input.startsAt, input.endsAt);
  const label = input.title?.trim() || (input.sessionType === 'pickup' ? 'Pickup' : 'Court booking');
  const prefix = input.kind === 'reminder' ? 'Reminder' : 'Confirmed';

  const body = `Pickup Teams: ${prefix} — ${label} at ${input.courtName}, ${when}.`;
  return { ok: true, to, body };
}
