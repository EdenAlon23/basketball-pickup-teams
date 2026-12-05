import { describe, expect, it } from 'vitest';
import { canReadStats, canRecordGameResult } from '../../src/lib/gameAccess';

describe('canRecordGameResult', () => {
  it('allows staff always', () => {
    expect(canRecordGameResult('staff', { isReservationCreator: false })).toBe(true);
  });

  it('allows customers only when they created the reservation', () => {
    expect(canRecordGameResult('customer', { isReservationCreator: true })).toBe(true);
    expect(canRecordGameResult('customer', { isReservationCreator: false })).toBe(false);
  });
});

describe('canReadStats', () => {
  it('allows authenticated reads', () => {
    expect(canReadStats()).toBe(true);
  });
});
