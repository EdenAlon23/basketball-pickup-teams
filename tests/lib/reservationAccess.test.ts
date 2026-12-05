import { describe, expect, it } from 'vitest';
import {
  canCancelReservation,
  canCreateReservation,
  canMutateCourts,
  canMutateParties,
} from '../../src/lib/reservationAccess';

describe('reservationAccess', () => {
  it('allows only staff to mutate courts and parties', () => {
    expect(canMutateCourts('staff')).toBe(true);
    expect(canMutateCourts('customer')).toBe(false);
    expect(canMutateParties('staff')).toBe(true);
    expect(canMutateParties('customer')).toBe(false);
  });

  it('lets staff create any reservation', () => {
    expect(canCreateReservation('staff', { forOwnIndividual: false })).toBe(true);
    expect(canCreateReservation('staff', { forOwnIndividual: true })).toBe(true);
  });

  it('lets customers create only self-serve individual reservations', () => {
    expect(canCreateReservation('customer', { forOwnIndividual: true })).toBe(true);
    expect(canCreateReservation('customer', { forOwnIndividual: false })).toBe(false);
  });

  it('lets staff cancel any reservation; customers only their own', () => {
    expect(canCancelReservation('staff', { isCreator: false })).toBe(true);
    expect(canCancelReservation('customer', { isCreator: true })).toBe(true);
    expect(canCancelReservation('customer', { isCreator: false })).toBe(false);
  });
});
