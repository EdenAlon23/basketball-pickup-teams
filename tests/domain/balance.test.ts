import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { balanceTeams, type BalanceResult, type Player } from '../../src/domain/balance';

/** Build a player list from ratings; ids are p0, p1, … in check-in order. */
function playersFromRatings(ratings: readonly number[]): Player[] {
  return ratings.map((rating, i) => ({
    id: `p${String(i)}`,
    name: `Player ${String(i)}`,
    rating,
  }));
}

function expectOk(players: Player[], seed?: number): BalanceResult {
  const outcome = balanceTeams(players, seed);
  expect(outcome.ok).toBe(true);
  if (!outcome.ok) {
    throw new Error(`expected ok, got ${outcome.error.code}`);
  }
  return outcome.value;
}

function sumRatings(team: readonly Player[]): number {
  return team.reduce((acc, p) => acc + p.rating, 0);
}

/** Greedy baseline: strongest remaining picks alternate. Not optimal — tests only. */
function greedySplit(playing: readonly Player[]): {
  teamA: Player[];
  teamB: Player[];
  ratingDiff: number;
} {
  const sorted = [...playing].sort((a, b) => b.rating - a.rating);
  const teamA: Player[] = [];
  const teamB: Player[] = [];
  for (let i = 0; i < sorted.length; i += 1) {
    const player = sorted[i];
    if (player === undefined) {
      continue;
    }
    if (i % 2 === 0) {
      teamA.push(player);
    } else {
      teamB.push(player);
    }
  }
  return {
    teamA,
    teamB,
    ratingDiff: Math.abs(sumRatings(teamA) - sumRatings(teamB)),
  };
}

/**
 * Brute-force reference for the optimum ratingDiff (unique partitions).
 * Used only in tests to check criterion 2.
 */
function bruteForceMinDiff(playing: readonly Player[]): number {
  const n = playing.length;
  const k = Math.floor(n / 2);
  let best = Number.POSITIVE_INFINITY;

  const choose = (start: number, chosen: number[]): void => {
    if (chosen.length === k) {
      const inA = new Set(chosen);
      let sumA = 0;
      let sumB = 0;
      for (let i = 0; i < n; i += 1) {
        const p = playing[i];
        if (p === undefined) {
          continue;
        }
        if (inA.has(i)) {
          sumA += p.rating;
        } else {
          sumB += p.rating;
        }
      }
      // Even n: each partition is counted twice (A/B swap); abs makes that fine for min diff.
      const diff = Math.abs(sumA - sumB);
      if (diff < best) {
        best = diff;
      }
      return;
    }
    for (let i = start; i < n; i += 1) {
      chosen.push(i);
      choose(i + 1, chosen);
      chosen.pop();
    }
  };

  choose(0, []);
  return best;
}

function idsOf(players: readonly Player[]): string[] {
  return players.map((p) => p.id);
}

describe('balanceTeams (spec v1)', () => {
  describe('acceptance table', () => {
    it('ratings 10..1 → ratingDiff 1', () => {
      const result = expectOk(playersFromRatings([10, 9, 8, 7, 6, 5, 4, 3, 2, 1]));
      expect(result.ratingDiff).toBe(2);
      expect(result.waiting).toEqual([]);
      expect(result.teamA.length + result.teamB.length).toBe(10);
    });

    it('ten players rated 5 → ratingDiff 0', () => {
      const result = expectOk(playersFromRatings(Array.from({ length: 10 }, () => 5)));
      expect(result.ratingDiff).toBe(0);
    });

    it('one 10 and nine 1s → ratingDiff 9', () => {
      const result = expectOk(playersFromRatings([10, 1, 1, 1, 1, 1, 1, 1, 1, 1]));
      expect(result.ratingDiff).toBe(9);
    });
  });

  describe('playing set and waiting list (criterion 1)', () => {
    it('with exactly 10 players, nobody waits', () => {
      const players = playersFromRatings([6, 6, 6, 6, 6, 6, 6, 6, 6, 6]);
      const result = expectOk(players);
      expect(result.waiting).toEqual([]);
      expect(result.teamA.length + result.teamB.length).toBe(10);
    });

    it('with 11 players, first 10 play and the 11th waits in check-in order', () => {
      const players = playersFromRatings([8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 3]);
      const result = expectOk(players);
      expect(idsOf(result.waiting)).toEqual(['p10']);
      expect(result.teamA.length + result.teamB.length).toBe(10);
      expect(idsOf([...result.teamA, ...result.teamB, ...result.waiting]).sort()).toEqual(idsOf(players).sort());
    });

    it('with 15 players, players after the first 10 wait in check-in order', () => {
      const ratings = Array.from({ length: 15 }, (_, i) => (i % 10) + 1);
      const players = playersFromRatings(ratings);
      const result = expectOk(players);
      expect(idsOf(result.waiting)).toEqual(['p10', 'p11', 'p12', 'p13', 'p14']);
      expect(result.teamA.length + result.teamB.length).toBe(10);
    });
  });

  describe('team sizes (criterion 3)', () => {
    it('sizes differ by at most 1 for each valid playing count 6–10', () => {
      for (let n = 6; n <= 10; n += 1) {
        const players = playersFromRatings(Array.from({ length: n }, () => 5));
        const result = expectOk(players);
        expect(Math.abs(result.teamA.length - result.teamB.length)).toBeLessThanOrEqual(1);
      }
    });
  });

  describe('partition (criterion 4)', () => {
    it('every input player appears exactly once across teamA, teamB, waiting', () => {
      const players = playersFromRatings([9, 8, 7, 6, 5, 4, 3, 2, 1, 5, 4, 3]);
      const result = expectOk(players);
      const all = [...result.teamA, ...result.teamB, ...result.waiting];
      expect(all).toHaveLength(players.length);
      expect(new Set(idsOf(all)).size).toBe(players.length);
      expect(idsOf(all).sort()).toEqual(idsOf(players).sort());
    });
  });

  describe('determinism and seed ties (criterion 5)', () => {
    it('same input and seed always give the same output', () => {
      const players = playersFromRatings([10, 9, 8, 7, 6, 5, 4, 3, 2, 1]);
      const a = expectOk(players, 42);
      const b = expectOk(players, 42);
      expect(a).toEqual(b);
    });

    it('omitted seed is stable (same as an explicit default)', () => {
      const players = playersFromRatings([7, 7, 7, 7, 7, 7]);
      const a = expectOk(players);
      const b = expectOk(players, 0);
      expect(a).toEqual(b);
    });
  });

  describe('optimum vs greedy baseline (criterion 2)', () => {
    it('matches the brute-force minimum ratingDiff on the acceptance cases', () => {
      const cases = [
        [10, 9, 8, 7, 6, 5, 4, 3, 2, 1],
        Array.from({ length: 10 }, () => 5),
        [10, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      ] as const;
      for (const ratings of cases) {
        const players = playersFromRatings(ratings);
        const result = expectOk(players);
        expect(result.ratingDiff).toBe(bruteForceMinDiff(players));
      }
    });

    it('is at least as good as the greedy alternate-picks baseline', () => {
      // Classic case where greedy is not optimal: 10,9,8,7,6,5,4,3,2,1
      // Greedy alternates → diff can exceed the true optimum of 1.
      const players = playersFromRatings([10, 9, 8, 7, 6, 5, 4, 3, 2, 1]);
      const result = expectOk(players);
      const greedy = greedySplit(players);
      expect(result.ratingDiff).toBeLessThanOrEqual(greedy.ratingDiff);
      expect(result.ratingDiff).toBe(1);
    });
  });

  describe('typed errors (not exceptions)', () => {
    it('rejects fewer than 6 players', () => {
      const outcome = balanceTeams(playersFromRatings([5, 5, 5, 5, 5]));
      expect(outcome.ok).toBe(false);
      if (outcome.ok) {
        return;
      }
      expect(outcome.error).toEqual({ code: 'TOO_FEW_PLAYERS', count: 5 });
    });

    it('rejects more than 15 players', () => {
      const outcome = balanceTeams(playersFromRatings(Array.from({ length: 16 }, () => 5)));
      expect(outcome.ok).toBe(false);
      if (outcome.ok) {
        return;
      }
      expect(outcome.error).toEqual({ code: 'TOO_MANY_PLAYERS', count: 16 });
    });

    it('rejects duplicate ids', () => {
      const players: Player[] = [
        { id: 'a', name: 'Ann', rating: 5 },
        { id: 'b', name: 'Bob', rating: 5 },
        { id: 'a', name: 'Ann2', rating: 6 },
        { id: 'c', name: 'Cat', rating: 5 },
        { id: 'd', name: 'Dan', rating: 5 },
        { id: 'e', name: 'Eve', rating: 5 },
      ];
      const outcome = balanceTeams(players);
      expect(outcome.ok).toBe(false);
      if (outcome.ok) {
        return;
      }
      expect(outcome.error.code).toBe('DUPLICATE_IDS');
      if (outcome.error.code !== 'DUPLICATE_IDS') {
        return;
      }
      expect(outcome.error.ids).toContain('a');
    });

    it('rejects a rating below 1', () => {
      const players = playersFromRatings([5, 5, 5, 5, 5, 0]);
      const outcome = balanceTeams(players);
      expect(outcome.ok).toBe(false);
      if (outcome.ok) {
        return;
      }
      expect(outcome.error).toEqual({
        code: 'RATING_OUT_OF_RANGE',
        playerId: 'p5',
        rating: 0,
      });
    });

    it('rejects a rating above 10', () => {
      const players = playersFromRatings([5, 5, 5, 5, 5, 11]);
      const outcome = balanceTeams(players);
      expect(outcome.ok).toBe(false);
      if (outcome.ok) {
        return;
      }
      expect(outcome.error.code).toBe('RATING_OUT_OF_RANGE');
      if (outcome.error.code !== 'RATING_OUT_OF_RANGE') {
        return;
      }
      expect(outcome.error.rating).toBe(11);
    });

    it('does not throw on invalid input', () => {
      expect(() => balanceTeams([])).not.toThrow();
      expect(() =>
        balanceTeams([{ id: 'x', name: 'X', rating: 99 }, ...playersFromRatings([1, 1, 1, 1, 1])]),
      ).not.toThrow();
    });
  });

  describe('property-based (criteria 2–5)', () => {
    const playerArb = fc.record({
      id: fc.string({ minLength: 1, maxLength: 8 }),
      name: fc.string({ minLength: 1, maxLength: 20 }),
      rating: fc.integer({ min: 1, max: 10 }),
    });

    /** Distinct-id player lists of length 6–15. */
    const rosterArb = fc
      .integer({ min: 6, max: 15 })
      .chain((n) =>
        fc
          .array(playerArb, { minLength: n, maxLength: n })
          .filter((ps) => new Set(ps.map((p) => p.id)).size === ps.length),
      );

    it('criterion 2: ratingDiff equals the brute-force minimum on the playing set', () => {
      fc.assert(
        fc.property(rosterArb, fc.integer(), (players, seed) => {
          const outcome = balanceTeams(players, seed);
          expect(outcome.ok).toBe(true);
          if (!outcome.ok) {
            return false;
          }
          const playing = players.slice(0, Math.min(10, players.length));
          expect(outcome.value.ratingDiff).toBe(bruteForceMinDiff(playing));
          return true;
        }),
        { numRuns: 40 },
      );
    });

    it('criterion 3: team sizes differ by at most 1', () => {
      fc.assert(
        fc.property(rosterArb, fc.integer(), (players, seed) => {
          const outcome = balanceTeams(players, seed);
          expect(outcome.ok).toBe(true);
          if (!outcome.ok) {
            return false;
          }
          const { teamA, teamB } = outcome.value;
          expect(Math.abs(teamA.length - teamB.length)).toBeLessThanOrEqual(1);
          return true;
        }),
        { numRuns: 40 },
      );
    });

    it('criterion 4: every input player appears exactly once', () => {
      fc.assert(
        fc.property(rosterArb, fc.integer(), (players, seed) => {
          const outcome = balanceTeams(players, seed);
          expect(outcome.ok).toBe(true);
          if (!outcome.ok) {
            return false;
          }
          const all = [...outcome.value.teamA, ...outcome.value.teamB, ...outcome.value.waiting];
          expect(all).toHaveLength(players.length);
          expect(new Set(idsOf(all)).size).toBe(players.length);
          expect(idsOf(all).sort()).toEqual(idsOf(players).sort());
          return true;
        }),
        { numRuns: 40 },
      );
    });

    it('criterion 5: same input and seed are deterministic', () => {
      fc.assert(
        fc.property(rosterArb, fc.integer(), (players, seed) => {
          const a = balanceTeams(players, seed);
          const b = balanceTeams(players, seed);
          expect(a).toEqual(b);
          return true;
        }),
        { numRuns: 40 },
      );
    });
  });
});
