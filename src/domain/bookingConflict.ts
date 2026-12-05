/**
 * Pure court-reservation conflict rules (spec-v2 §2.2).
 * Half-open intervals [startsAt, endsAt). No I/O.
 */

export type ReservationStatus = 'active' | 'cancelled';

export type TimeRange = {
  startsAt: Date;
  endsAt: Date;
};

export type ReservationInterval = TimeRange & {
  courtId: string;
};

export type ExistingReservation = ReservationInterval & {
  id: string;
  status: ReservationStatus;
};

export type ConflictCheckOptions = {
  /** When moving/editing, ignore this reservation id against itself. */
  excludeId?: string;
};

export type ReservationSlotOk = { ok: true };
export type ReservationSlotInvalid = { ok: false; code: 'INVALID_RANGE' };
export type ReservationSlotConflict = {
  ok: false;
  code: 'CONFLICT';
  conflictingIds: string[];
};
export type ReservationSlotResult = ReservationSlotOk | ReservationSlotInvalid | ReservationSlotConflict;

/** True when two half-open ranges overlap. Touching endpoints do not overlap. */
export function intervalsOverlap(a: TimeRange, b: TimeRange): boolean {
  return a.startsAt.getTime() < b.endsAt.getTime() && b.startsAt.getTime() < a.endsAt.getTime();
}

export function isValidRange(range: TimeRange): boolean {
  return range.startsAt.getTime() < range.endsAt.getTime();
}

/**
 * Active reservations on the same court that overlap the candidate.
 * Cancelled rows and other courts are ignored.
 */
export function findCourtConflicts(
  candidate: ReservationInterval,
  existing: readonly ExistingReservation[],
  options: ConflictCheckOptions = {},
): ExistingReservation[] {
  const excludeId = options.excludeId;
  return existing.filter((row) => {
    if (excludeId !== undefined && row.id === excludeId) {
      return false;
    }
    if (row.status !== 'active') {
      return false;
    }
    if (row.courtId !== candidate.courtId) {
      return false;
    }
    return intervalsOverlap(candidate, row);
  });
}

/** Validate range shape then reject overlapping active bookings on the same court. */
export function validateReservationSlot(
  candidate: ReservationInterval,
  existing: readonly ExistingReservation[],
  options: ConflictCheckOptions = {},
): ReservationSlotResult {
  if (!isValidRange(candidate)) {
    return { ok: false, code: 'INVALID_RANGE' };
  }

  const conflicts = findCourtConflicts(candidate, existing, options);
  if (conflicts.length > 0) {
    return {
      ok: false,
      code: 'CONFLICT',
      conflictingIds: conflicts.map((c) => c.id),
    };
  }

  return { ok: true };
}
