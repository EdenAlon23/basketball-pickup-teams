import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { sumStat, validateBoxScores, type BoxScoreLine } from '../../src/domain/boxScore';

function line(overrides: Partial<BoxScoreLine> & Pick<BoxScoreLine, 'profileId' | 'team'>): BoxScoreLine {
  return {
    points: 10,
    rebounds: 2,
    assists: 1,
    ...overrides,
  };
}

describe('validateBoxScores', () => {
  it('accepts a minimal valid two-team box score (points only)', () => {
    const result = validateBoxScores([
      line({ profileId: 'p1', team: 'team_a', points: 12, rebounds: null, assists: null }),
      line({ profileId: 'p2', team: 'team_b', points: 8, rebounds: null, assists: null }),
    ]);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value).toHaveLength(2);
      expect(result.value[0]?.rebounds).toBeNull();
    }
  });

  it('rejects an empty box score', () => {
    const result = validateBoxScores([]);
    expect(result).toEqual({ ok: false, error: { code: 'EMPTY_BOX_SCORE' } });
  });

  it('rejects duplicate players', () => {
    const result = validateBoxScores([
      line({ profileId: 'p1', team: 'team_a' }),
      line({ profileId: 'p1', team: 'team_b' }),
    ]);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe('DUPLICATE_PLAYERS');
    }
  });

  it('rejects negative points', () => {
    const result = validateBoxScores([
      line({ profileId: 'p1', team: 'team_a', points: -1 }),
      line({ profileId: 'p2', team: 'team_b', points: 0 }),
    ]);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe('INVALID_POINTS');
    }
  });

  it('rejects a roster missing one team', () => {
    const result = validateBoxScores([
      line({ profileId: 'p1', team: 'team_a' }),
      line({ profileId: 'p2', team: 'team_a' }),
    ]);
    expect(result).toEqual({ ok: false, error: { code: 'MISSING_TEAM', missing: 'team_b' } });
  });

  it('rejects non-integer rebounds when provided', () => {
    const result = validateBoxScores([
      line({ profileId: 'p1', team: 'team_a', rebounds: 1.5 }),
      line({ profileId: 'p2', team: 'team_b' }),
    ]);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe('INVALID_REBOUNDS');
    }
  });
});

describe('sumStat', () => {
  const lines: BoxScoreLine[] = [
    line({ profileId: 'p1', team: 'team_a', points: 10, rebounds: 3, assists: 2 }),
    line({ profileId: 'p2', team: 'team_b', points: 7, rebounds: null, assists: 1 }),
  ];

  it('sums points for all players or one team', () => {
    expect(sumStat(lines, 'points')).toBe(17);
    expect(sumStat(lines, 'points', 'team_a')).toBe(10);
    expect(sumStat(lines, 'rebounds')).toBe(3);
  });

  it('property: team point sums add to the total', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            profileId: fc.uuid(),
            team: fc.constantFrom('team_a' as const, 'team_b' as const),
            points: fc.integer({ min: 0, max: 100 }),
            rebounds: fc.option(fc.integer({ min: 0, max: 30 }), { nil: null }),
            assists: fc.option(fc.integer({ min: 0, max: 30 }), { nil: null }),
          }),
          { minLength: 2, maxLength: 12 },
        ),
        (raw) => {
          // Ensure unique ids and both teams for a usable sample.
          const unique = new Map<string, BoxScoreLine>();
          for (const row of raw) {
            unique.set(row.profileId, row);
          }
          const sample = [...unique.values()];
          if (!sample.some((s) => s.team === 'team_a') || !sample.some((s) => s.team === 'team_b')) {
            return true;
          }
          const total = sumStat(sample, 'points');
          expect(sumStat(sample, 'points', 'team_a') + sumStat(sample, 'points', 'team_b')).toBe(total);
          return true;
        },
      ),
    );
  });
});
