/**
 * Pure post-game box-score validation (spec-v2 §2.3 / framing-v2 DoD #9).
 * Personal stats are recorded after the game — not live play-by-play. No I/O.
 */

export type TeamSide = 'team_a' | 'team_b';

export type BoxScoreLine = {
  profileId: string;
  team: TeamSide;
  /** Required: non-negative integer points. */
  points: number;
  /** Optional when provided: non-negative integer. */
  rebounds?: number | null;
  /** Optional when provided: non-negative integer. */
  assists?: number | null;
};

export type BoxScoreError =
  | { code: 'EMPTY_BOX_SCORE' }
  | { code: 'DUPLICATE_PLAYERS'; profileIds: string[] }
  | { code: 'INVALID_POINTS'; profileId: string; points: number }
  | { code: 'INVALID_REBOUNDS'; profileId: string; rebounds: number }
  | { code: 'INVALID_ASSISTS'; profileId: string; assists: number }
  | { code: 'INVALID_TEAM'; profileId: string; team: unknown }
  | { code: 'MISSING_TEAM'; missing: TeamSide }
  | { code: 'EMPTY_PROFILE_ID' };

export type BoxScoreOk = { ok: true; value: readonly BoxScoreLine[] };
export type BoxScoreFail = { ok: false; error: BoxScoreError };
export type BoxScoreOutcome = BoxScoreOk | BoxScoreFail;

function isNonNegativeInt(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}

function isTeamSide(value: unknown): value is TeamSide {
  return value === 'team_a' || value === 'team_b';
}

/**
 * Validate a set of per-player box-score lines for one game.
 * Points are required; rebounds and assists may be omitted or null.
 * Both teams must appear at least once.
 */
export function validateBoxScores(lines: readonly BoxScoreLine[]): BoxScoreOutcome {
  if (lines.length === 0) {
    return { ok: false, error: { code: 'EMPTY_BOX_SCORE' } };
  }

  const seen = new Map<string, number>();
  let hasA = false;
  let hasB = false;
  const normalized: BoxScoreLine[] = [];

  for (const line of lines) {
    const profileId = typeof line.profileId === 'string' ? line.profileId.trim() : '';
    if (profileId.length === 0) {
      return { ok: false, error: { code: 'EMPTY_PROFILE_ID' } };
    }

    const count = seen.get(profileId) ?? 0;
    seen.set(profileId, count + 1);

    if (!isTeamSide(line.team)) {
      return { ok: false, error: { code: 'INVALID_TEAM', profileId, team: line.team } };
    }
    if (line.team === 'team_a') {
      hasA = true;
    } else {
      hasB = true;
    }

    if (!isNonNegativeInt(line.points)) {
      return { ok: false, error: { code: 'INVALID_POINTS', profileId, points: line.points } };
    }

    const rebounds = line.rebounds === undefined || line.rebounds === null ? null : line.rebounds;
    if (rebounds !== null && !isNonNegativeInt(rebounds)) {
      return { ok: false, error: { code: 'INVALID_REBOUNDS', profileId, rebounds } };
    }

    const assists = line.assists === undefined || line.assists === null ? null : line.assists;
    if (assists !== null && !isNonNegativeInt(assists)) {
      return { ok: false, error: { code: 'INVALID_ASSISTS', profileId, assists } };
    }

    normalized.push({
      profileId,
      team: line.team,
      points: line.points,
      rebounds,
      assists,
    });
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

  return { ok: true, value: normalized };
}

/** Sum a numeric box-score field, treating null/undefined as 0. */
export function sumStat(
  lines: readonly BoxScoreLine[],
  field: 'points' | 'rebounds' | 'assists',
  team?: TeamSide,
): number {
  let total = 0;
  for (const line of lines) {
    if (team !== undefined && line.team !== team) {
      continue;
    }
    const raw = line[field];
    if (typeof raw === 'number') {
      total += raw;
    }
  }
  return total;
}
