import type { UserRole } from '@/db/schema';

/** Staff-only facility ops: courts. */
export function canMutateCourts(role: UserRole): boolean {
  return role === 'staff';
}

/** Staff-only facility ops: groups and individuals directories. */
export function canMutateParties(role: UserRole): boolean {
  return role === 'staff';
}

/**
 * Staff may book for any party. Customers may only create a reservation
 * for their own linked individual (self-serve).
 */
export function canCreateReservation(role: UserRole, options: { forOwnIndividual: boolean }): boolean {
  if (role === 'staff') {
    return true;
  }
  return options.forOwnIndividual;
}

/** Staff may cancel any; customers may cancel reservations they created. */
export function canCancelReservation(role: UserRole, options: { isCreator: boolean }): boolean {
  if (role === 'staff') {
    return true;
  }
  return options.isCreator;
}
