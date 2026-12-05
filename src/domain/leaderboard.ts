/**
 * Pure leaderboard ranking (spec-v2 §2.3 / framing-v2 DoD #8).
 * Sort by rating, then games played, then display name. No I/O.
 */

export type LeaderboardPlayer = {
  profileId: string;
  displayName: string;
  rating: number;
  gamesPlayed: number;
  points: number;
  rebounds: number;
  assists: number;
};

export type RankedLeaderboardPlayer = LeaderboardPlayer & {
  rank: number;
};

/**
 * Competition ranking: equal sort keys share a rank; next rank skips
 * (1, 2, 2, 4). Stable among equal keys by preserving input order.
 */
export function rankLeaderboard(players: readonly LeaderboardPlayer[]): RankedLeaderboardPlayer[] {
  const sorted = [...players].sort((a, b) => {
    if (b.rating !== a.rating) {
      return b.rating - a.rating;
    }
    if (b.gamesPlayed !== a.gamesPlayed) {
      return b.gamesPlayed - a.gamesPlayed;
    }
    const nameCmp = a.displayName.localeCompare(b.displayName);
    if (nameCmp !== 0) {
      return nameCmp;
    }
    return a.profileId.localeCompare(b.profileId);
  });

  const ranked: RankedLeaderboardPlayer[] = [];
  for (let i = 0; i < sorted.length; i += 1) {
    const player = sorted[i];
    if (player === undefined) {
      continue;
    }
    let rank = i + 1;
    if (i > 0) {
      const prev = sorted[i - 1];
      const prevRanked = ranked[i - 1];
      if (
        prev !== undefined &&
        prevRanked !== undefined &&
        prev.rating === player.rating &&
        prev.gamesPlayed === player.gamesPlayed
      ) {
        rank = prevRanked.rank;
      }
    }
    ranked.push({ ...player, rank });
  }
  return ranked;
}

/** Aggregate box-score totals keyed by profile for leaderboard stats columns. */
export function aggregatePlayerStats(
  lines: readonly {
    profileId: string;
    points: number;
    rebounds: number | null;
    assists: number | null;
  }[],
): Map<string, { gamesPlayed: number; points: number; rebounds: number; assists: number }> {
  const map = new Map<string, { gamesPlayed: number; points: number; rebounds: number; assists: number }>();
  for (const line of lines) {
    const current = map.get(line.profileId) ?? {
      gamesPlayed: 0,
      points: 0,
      rebounds: 0,
      assists: 0,
    };
    current.gamesPlayed += 1;
    current.points += line.points;
    current.rebounds += line.rebounds ?? 0;
    current.assists += line.assists ?? 0;
    map.set(line.profileId, current);
  }
  return map;
}
