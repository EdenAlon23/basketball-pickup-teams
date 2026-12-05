import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import {
  type ExistingReservation,
  type ReservationInterval,
  findCourtConflicts,
  intervalsOverlap,
  validateReservationSlot,
} from '../../src/domain/bookingConflict';

function interval(startsAt: string, endsAt: string, overrides: Partial<ReservationInterval> = {}): ReservationInterval {
  return {
    courtId: 'court-1',
    startsAt: new Date(startsAt),
    endsAt: new Date(endsAt),
    ...overrides,
  };
}

function existing(
  id: string,
  startsAt: string,
  endsAt: string,
  overrides: Partial<ExistingReservation> = {},
): ExistingReservation {
  return {
    id,
    courtId: 'court-1',
    startsAt: new Date(startsAt),
    endsAt: new Date(endsAt),
    status: 'active',
    ...overrides,
  };
}

describe('intervalsOverlap (half-open [start, end))', () => {
  it('detects a partial overlap', () => {
    expect(
      intervalsOverlap(
        { startsAt: new Date('2026-12-05T10:00:00Z'), endsAt: new Date('2026-12-05T12:00:00Z') },
        { startsAt: new Date('2026-12-05T11:00:00Z'), endsAt: new Date('2026-12-05T13:00:00Z') },
      ),
    ).toBe(true);
  });

  it('treats back-to-back slots as free of conflict', () => {
    expect(
      intervalsOverlap(
        { startsAt: new Date('2026-12-05T10:00:00Z'), endsAt: new Date('2026-12-05T11:00:00Z') },
        { startsAt: new Date('2026-12-05T11:00:00Z'), endsAt: new Date('2026-12-05T12:00:00Z') },
      ),
    ).toBe(false);
  });

  it('detects containment either way', () => {
    expect(
      intervalsOverlap(
        { startsAt: new Date('2026-12-05T10:00:00Z'), endsAt: new Date('2026-12-05T14:00:00Z') },
        { startsAt: new Date('2026-12-05T11:00:00Z'), endsAt: new Date('2026-12-05T12:00:00Z') },
      ),
    ).toBe(true);
    expect(
      intervalsOverlap(
        { startsAt: new Date('2026-12-05T11:00:00Z'), endsAt: new Date('2026-12-05T12:00:00Z') },
        { startsAt: new Date('2026-12-05T10:00:00Z'), endsAt: new Date('2026-12-05T14:00:00Z') },
      ),
    ).toBe(true);
  });

  it('is false when ranges are disjoint', () => {
    expect(
      intervalsOverlap(
        { startsAt: new Date('2026-12-05T08:00:00Z'), endsAt: new Date('2026-12-05T09:00:00Z') },
        { startsAt: new Date('2026-12-05T10:00:00Z'), endsAt: new Date('2026-12-05T11:00:00Z') },
      ),
    ).toBe(false);
  });
});

describe('findCourtConflicts', () => {
  it('returns overlapping active reservations on the same court', () => {
    const conflicts = findCourtConflicts(interval('2026-12-05T10:00:00Z', '2026-12-05T12:00:00Z'), [
      existing('a', '2026-12-05T09:00:00Z', '2026-12-05T10:30:00Z'),
      existing('b', '2026-12-05T12:00:00Z', '2026-12-05T13:00:00Z'),
    ]);
    expect(conflicts.map((c) => c.id)).toEqual(['a']);
  });

  it('ignores cancelled reservations', () => {
    const conflicts = findCourtConflicts(interval('2026-12-05T10:00:00Z', '2026-12-05T12:00:00Z'), [
      existing('a', '2026-12-05T10:00:00Z', '2026-12-05T11:00:00Z', { status: 'cancelled' }),
    ]);
    expect(conflicts).toEqual([]);
  });

  it('ignores other courts', () => {
    const conflicts = findCourtConflicts(interval('2026-12-05T10:00:00Z', '2026-12-05T12:00:00Z'), [
      existing('a', '2026-12-05T10:00:00Z', '2026-12-05T11:00:00Z', { courtId: 'court-2' }),
    ]);
    expect(conflicts).toEqual([]);
  });

  it('skips a reservation when excludeId matches (move/edit case)', () => {
    const conflicts = findCourtConflicts(
      interval('2026-12-05T10:00:00Z', '2026-12-05T12:00:00Z'),
      [existing('self', '2026-12-05T10:00:00Z', '2026-12-05T12:00:00Z')],
      { excludeId: 'self' },
    );
    expect(conflicts).toEqual([]);
  });
});

describe('validateReservationSlot', () => {
  it('rejects inverted or empty ranges', () => {
    const result = validateReservationSlot(interval('2026-12-05T12:00:00Z', '2026-12-05T10:00:00Z'), []);
    expect(result).toEqual({ ok: false, code: 'INVALID_RANGE' });
  });

  it('rejects when start equals end', () => {
    const result = validateReservationSlot(interval('2026-12-05T10:00:00Z', '2026-12-05T10:00:00Z'), []);
    expect(result).toEqual({ ok: false, code: 'INVALID_RANGE' });
  });

  it('accepts a free slot', () => {
    const result = validateReservationSlot(interval('2026-12-05T10:00:00Z', '2026-12-05T11:00:00Z'), [
      existing('a', '2026-12-05T08:00:00Z', '2026-12-05T09:00:00Z'),
    ]);
    expect(result).toEqual({ ok: true });
  });

  it('returns CONFLICT with the overlapping ids', () => {
    const result = validateReservationSlot(interval('2026-12-05T10:00:00Z', '2026-12-05T12:00:00Z'), [
      existing('a', '2026-12-05T09:30:00Z', '2026-12-05T10:30:00Z'),
      existing('b', '2026-12-05T11:00:00Z', '2026-12-05T13:00:00Z'),
    ]);
    expect(result).toEqual({
      ok: false,
      code: 'CONFLICT',
      conflictingIds: ['a', 'b'],
    });
  });

  it('property: any accepted slot has no half-open overlap with active same-court peers', () => {
    const epoch = Date.parse('2026-12-05T00:00:00Z');
    const slotArb = fc
      .tuple(fc.integer({ min: 0, max: 20 }), fc.integer({ min: 1, max: 6 }))
      .map(([startHour, lengthHours]) => ({
        startsAt: new Date(epoch + startHour * 3_600_000),
        endsAt: new Date(epoch + (startHour + lengthHours) * 3_600_000),
      }));

    fc.assert(
      fc.property(slotArb, fc.array(slotArb, { maxLength: 8 }), (candidate, peers) => {
        const existingRows: ExistingReservation[] = peers.map((peer, index) => ({
          id: `e-${String(index)}`,
          courtId: 'court-1',
          startsAt: peer.startsAt,
          endsAt: peer.endsAt,
          status: 'active' as const,
        }));
        const result = validateReservationSlot(
          { courtId: 'court-1', startsAt: candidate.startsAt, endsAt: candidate.endsAt },
          existingRows,
        );
        if (!result.ok) {
          if (result.code === 'INVALID_RANGE') {
            return candidate.startsAt.getTime() >= candidate.endsAt.getTime();
          }
          return result.conflictingIds.every((id) => {
            const row = existingRows.find((e) => e.id === id);
            return row !== undefined && intervalsOverlap(candidate, row);
          });
        }
        return existingRows.every((row) => !intervalsOverlap(candidate, row));
      }),
      { numRuns: 100 },
    );
  });
});
