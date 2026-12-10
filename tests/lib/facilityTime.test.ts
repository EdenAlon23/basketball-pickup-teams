import { describe, expect, it } from 'vitest';
import {
  FACILITY_TIME_ZONE,
  formatFacilityDateTime,
  formatFacilityDay,
  formatFacilityTime,
} from '../../src/lib/facilityTime';

// Spec v2.1 criterion 2.5.22: every time shown is Asia/Jerusalem, 24-hour, regardless of the device zone.
// CI runs in UTC; these cases fail if the process zone leaks into the output.

describe('facility time (spec v2.1 §2.5.22)', () => {
  it('is Asia/Jerusalem', () => {
    expect(FACILITY_TIME_ZONE).toBe('Asia/Jerusalem');
  });

  it('shows a 20:00 winter booking (UTC+2) as 20:00', () => {
    expect(formatFacilityTime('2026-12-15T18:00:00.000Z')).toBe('20:00');
  });

  it('shows a 20:00 summer booking (UTC+3) as 20:00', () => {
    expect(formatFacilityTime('2027-07-15T17:00:00.000Z')).toBe('20:00');
  });

  it('uses 24-hour time past midnight local, not the UTC day', () => {
    // 22:30 UTC on Dec 15 is 00:30 on Dec 16 in Israel.
    expect(formatFacilityTime('2026-12-15T22:30:00.000Z')).toBe('00:30');
    expect(formatFacilityDay('2026-12-15T22:30:00.000Z')).toBe('16 Dec');
  });

  it('formats date and time together in the facility zone', () => {
    expect(formatFacilityDateTime('2026-12-15T18:05:00.000Z')).toBe('Tue 15 Dec, 20:05');
  });

  it('accepts a Date as well as an ISO string', () => {
    expect(formatFacilityTime(new Date('2026-12-15T18:00:00.000Z'))).toBe('20:00');
  });
});
