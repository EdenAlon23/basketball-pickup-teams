/**
 * Pure zero-sum rating updates after a recorded game result (spec-v2 §2.3).
 * Ratings stay on the spec-v1 1–10 integer scale. No I/O.
 */

export type TeamSide = 'team_a' | 'team_b';
export type GameWinner = TeamSide | 'draw';

export type RatedPlayer = {
  profileId: string;
  team: TeamSide;
  rating: number;
};

export type RatingUpdate = {
  profileId: string;
  ratingBefore: number;
  ratingAfter: number;
  delta: number;
};

export type RatingError =
  | { code: 'EMPTY_ROSTER' }
  | { code: 'DUPLICATE_PLAYERS'; profileIds: string[] }
  | { code: 'MISSING_TEAM'; missing: TeamSide }
  | { code: 'RATING_OUT_OF_RANGE'; profileId: string; rating: number }
  | { code: 'INVALID_STEP'; step: number };

export type RatingOutcome =
  { ok: true; value: { updates: RatingUpdate[]; winner: GameWinner } } | { ok: false; error: RatingError };

export const MIN_RATING = 1;
export const MAX_RATING = 10;
export const DEFAULT_RATING = 5;

export function isValidRating(rating: number): boolean {
  return Number.isInteger(rating) && rating >= MIN_RATING && rating <= MAX_RATING;
}

function clampRating(rating: number): number {
  if (rating < MIN_RATING) {
    return MIN_RATING;
  }
  if (rating > MAX_RATING) {
    return MAX_RATING;
  }
  return rating;
}

/**
 * Apply a zero-sum result.
 * - draw → every delta is 0
 * - win → each winner +step, each loser −step (equal team sizes preserve sum when no clamp)
 * Clamping to [1, 10] can break exact zero-sum at the edges; callers still persist
 * the clamped values and append-only history of the applied deltas.
 */
export function applyGameResult(roster: readonly RatedPlayer[], winner: GameWinner, step = 1): RatingOutcome {
  if (roster.length === 0) {
    return { ok: false, error: { code: 'EMPTY_ROSTER' } };
  }
  if (!Number.isInteger(step) || step < 0) {
    return { ok: false, error: { code: 'INVALID_STEP', step } };
  }

  const seen = new Map<string, number>();
  let hasA = false;
  let hasB = false;
  for (const player of roster) {
    const count = seen.get(player.profileId) ?? 0;
    seen.set(player.profileId, count + 1);
    if (!isValidRating(player.rating)) {
      return {
        ok: false,
        error: { code: 'RATING_OUT_OF_RANGE', profileId: player.profileId, rating: player.rating },
      };
    }
    if (player.team === 'team_a') {
      hasA = true;
    } else {
      hasB = true;
    }
  }

  const duplicates = [...seen.entries()].filter(([, n]) => n > 1).map(([id]) => id);
  if (duplicates.length > 0) {
    return { ok: false, error: { code: 'DUPLICATE_PLAYERS', profileIds: duplicates } };
  }
  if (!hasA) {
    return { ok: false, error: { code: 'MISSING_TEAM', missing: 'team_a' } };
  }
  if (!hasB) {
    return { ok: false, error: { code: 'MISSING_TEAM', missing: 'team_b' } };
  }

  const updates: RatingUpdate[] = roster.map((player) => {
    let delta = 0;
    if (winner !== 'draw' && step > 0) {
      if (player.team === winner) {
        delta = step;
      } else {
        delta = -step;
      }
    }
    const ratingAfter = clampRating(player.rating + delta);
    return {
      profileId: player.profileId,
      ratingBefore: player.rating,
      ratingAfter,
      delta: ratingAfter - player.rating,
    };
  });

  return { ok: true, value: { updates, winner } };
}

/** Sum of applied deltas — 0 when equal sides and no clamping. */
export function sumDeltas(updates: readonly RatingUpdate[]): number {
  let sum = 0;
  for (const u of updates) {
    sum += u.delta;
  }
  return sum;
}
