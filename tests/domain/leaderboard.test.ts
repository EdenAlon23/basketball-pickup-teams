import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { aggregatePlayerStats, rankLeaderboard, type LeaderboardPlayer } from '../../src/domain/leaderboard';

function entry(overrides: Partial<LeaderboardPlayer> & Pick<LeaderboardPlayer, 'profileId'>): LeaderboardPlayer {
  return {
    displayName: overrides.profileId,
    rating: 5,
    gamesPlayed: 0,
    points: 0,
    rebounds: 0,
    assists: 0,
    ...overrides,
  };
}

describe('rankLeaderboard', () => {
  it('orders by rating descending', () => {
    const ranked = rankLeaderboard([
      entry({ profileId: 'low', rating: 3 }),
      entry({ profileId: 'high', rating: 9 }),
      entry({ profileId: 'mid', rating: 6 }),
    ]);
    expect(ranked.map((r) => r.profileId)).toEqual(['high', 'mid', 'low']);
    expect(ranked.map((r) => r.rank)).toEqual([1, 2, 3]);
  });

  it('breaks ties by gamesPlayed then displayName with competition ranks', () => {
    const ranked = rankLeaderboard([
      entry({ profileId: 'a', displayName: 'Ann', rating: 8, gamesPlayed: 2 }),
      entry({ profileId: 'b', displayName: 'Bob', rating: 8, gamesPlayed: 2 }),
      entry({ profileId: 'c', displayName: 'Cara', rating: 7, gamesPlayed: 10 }),
    ]);
    expect(ranked[0]?.rank).toBe(1);
    expect(ranked[1]?.rank).toBe(1);
    expect(ranked[2]?.rank).toBe(3);
    expect(ranked[0]?.displayName).toBe('Ann');
  });

  it('property: ranks are positive and non-decreasing in sort order', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            profileId: fc.uuid(),
            displayName: fc.string({ minLength: 1, maxLength: 20 }),
            rating: fc.integer({ min: 1, max: 10 }),
            gamesPlayed: fc.integer({ min: 0, max: 50 }),
            points: fc.integer({ min: 0, max: 500 }),
            rebounds: fc.integer({ min: 0, max: 200 }),
            assists: fc.integer({ min: 0, max: 200 }),
          }),
          { maxLength: 20 },
        ),
        (players) => {
          const unique = new Map(players.map((p) => [p.profileId, p]));
          const ranked = rankLeaderboard([...unique.values()]);
          for (let i = 0; i < ranked.length; i += 1) {
            const row = ranked[i];
            expect(row?.rank).toBeGreaterThanOrEqual(1);
            if (i > 0) {
              const prev = ranked[i - 1];
              expect(row?.rank).toBeGreaterThanOrEqual(prev?.rank ?? 0);
              expect((prev?.rating ?? 0) >= (row?.rating ?? 0)).toBe(true);
            }
          }
        },
      ),
    );
  });
});

describe('aggregatePlayerStats', () => {
  it('sums points/rebounds/assists and counts games per player', () => {
    const map = aggregatePlayerStats([
      { profileId: 'p1', points: 10, rebounds: 2, assists: 1 },
      { profileId: 'p1', points: 5, rebounds: null, assists: 3 },
      { profileId: 'p2', points: 8, rebounds: 4, assists: null },
    ]);
    expect(map.get('p1')).toEqual({ gamesPlayed: 2, points: 15, rebounds: 2, assists: 4 });
    expect(map.get('p2')).toEqual({ gamesPlayed: 1, points: 8, rebounds: 4, assists: 0 });
  });
});
