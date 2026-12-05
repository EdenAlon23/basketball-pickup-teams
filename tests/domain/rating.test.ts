import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import {
  DEFAULT_RATING,
  MAX_RATING,
  MIN_RATING,
  applyGameResult,
  isValidRating,
  sumDeltas,
  type RatedPlayer,
} from '../../src/domain/rating';

function player(profileId: string, team: 'team_a' | 'team_b', rating = DEFAULT_RATING): RatedPlayer {
  return { profileId, team, rating };
}

describe('isValidRating', () => {
  it('accepts integers in 1–10', () => {
    expect(isValidRating(1)).toBe(true);
    expect(isValidRating(10)).toBe(true);
    expect(isValidRating(5)).toBe(true);
  });

  it('rejects out of range or non-integers', () => {
    expect(isValidRating(0)).toBe(false);
    expect(isValidRating(11)).toBe(false);
    expect(isValidRating(5.5)).toBe(false);
  });
});

describe('applyGameResult', () => {
  const evenRoster = [
    player('a1', 'team_a', 5),
    player('a2', 'team_a', 6),
    player('b1', 'team_b', 5),
    player('b2', 'team_b', 4),
  ];

  it('is a no-op on draw', () => {
    const result = applyGameResult(evenRoster, 'draw');
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.updates.every((u) => u.delta === 0)).toBe(true);
      expect(sumDeltas(result.value.updates)).toBe(0);
    }
  });

  it('gives +1 to winners and −1 to losers when sides are equal and away from clamps', () => {
    const result = applyGameResult(evenRoster, 'team_a', 1);
    expect(result.ok).toBe(true);
    if (result.ok) {
      const byId = new Map(result.value.updates.map((u) => [u.profileId, u]));
      expect(byId.get('a1')?.ratingAfter).toBe(6);
      expect(byId.get('b1')?.ratingAfter).toBe(4);
      expect(sumDeltas(result.value.updates)).toBe(0);
    }
  });

  it('rejects empty roster and missing teams', () => {
    expect(applyGameResult([], 'team_a').ok).toBe(false);
    expect(applyGameResult([player('a1', 'team_a')], 'team_a').ok).toBe(false);
  });

  it('rejects duplicate players and out-of-range ratings', () => {
    const dup = applyGameResult([player('a1', 'team_a'), player('a1', 'team_b'), player('b1', 'team_b')], 'team_a');
    expect(dup.ok).toBe(false);
    const bad = applyGameResult([player('a1', 'team_a', 99), player('b1', 'team_b')], 'team_a');
    expect(bad.ok).toBe(false);
  });

  it('clamps to [1, 10]', () => {
    const result = applyGameResult(
      [player('a1', 'team_a', MAX_RATING), player('b1', 'team_b', MIN_RATING)],
      'team_a',
      1,
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.updates.find((u) => u.profileId === 'a1')?.ratingAfter).toBe(MAX_RATING);
      expect(result.value.updates.find((u) => u.profileId === 'b1')?.ratingAfter).toBe(MIN_RATING);
    }
  });

  it('property: equal-sized teams mid-scale preserve rating sum for wins', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 5 }),
        fc.array(fc.integer({ min: 3, max: 8 }), { minLength: 2, maxLength: 5 }),
        (n, ratings) => {
          const teamSize = Math.min(n, ratings.length);
          const roster: RatedPlayer[] = [];
          for (let i = 0; i < teamSize; i += 1) {
            const rating = ratings[i] ?? DEFAULT_RATING;
            roster.push(player(`a${String(i)}`, 'team_a', rating));
            roster.push(player(`b${String(i)}`, 'team_b', rating));
          }
          const before = roster.reduce((s, p) => s + p.rating, 0);
          const result = applyGameResult(roster, 'team_b', 1);
          expect(result.ok).toBe(true);
          if (result.ok) {
            const after = result.value.updates.reduce((s, u) => s + u.ratingAfter, 0);
            expect(after).toBe(before);
            expect(sumDeltas(result.value.updates)).toBe(0);
          }
        },
      ),
    );
  });
});
