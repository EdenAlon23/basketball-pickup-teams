/**
 * Pure team-balance domain (spec v1) — stub for tests-first commit.
 * Replaced by the exhaustive implementation in the following feat commit.
 */

export type Player = {
  id: string;
  name: string;
  rating: number;
};

export type BalanceResult = {
  teamA: Player[];
  teamB: Player[];
  waiting: Player[];
  ratingDiff: number;
};

export type BalanceError =
  | { code: 'TOO_FEW_PLAYERS'; count: number }
  | { code: 'TOO_MANY_PLAYERS'; count: number }
  | { code: 'DUPLICATE_IDS'; ids: string[] }
  | { code: 'RATING_OUT_OF_RANGE'; playerId: string; rating: number };

export type BalanceOutcome = { ok: true; value: BalanceResult } | { ok: false; error: BalanceError };

/** Stub: always rejects so the test suite can compile before the real algorithm lands. */
export function balanceTeams(players: readonly Player[], _seed = 0): BalanceOutcome {
  return { ok: false, error: { code: 'TOO_FEW_PLAYERS', count: players.length } };
}
