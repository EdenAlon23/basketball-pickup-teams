import type { UserRole } from '@/db/schema';

/**
 * Who may create a game row for a pickup reservation and record its result.
 * Staff always; customers when they created the reservation (organizer stand-in
 * until a dedicated organizer privilege exists — spec-v2 assumption 6).
 */
export function canRecordGameResult(role: UserRole, options: { isReservationCreator: boolean }): boolean {
  if (role === 'staff') {
    return true;
  }
  return options.isReservationCreator;
}

/** Signed-in callers may read leaderboards and game box scores (role checked at auth). */
export function canReadStats(): boolean {
  return true;
}
