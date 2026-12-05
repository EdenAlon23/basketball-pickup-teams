import { eq } from 'drizzle-orm';
import { getDb } from '@/db';
import { games, playerGameStats, profiles } from '@/db/schema';
import { aggregatePlayerStats, rankLeaderboard, type LeaderboardPlayer } from '@/domain/leaderboard';
import { jsonError, requireProfile } from '@/lib/auth';

/**
 * Group or facility-wide leaderboard by current rating, with career box-score totals.
 * Query: optional `groupId` scopes to games recorded for that group.
 */
export async function GET(request: Request) {
  try {
    await requireProfile();
    const url = new URL(request.url);
    const groupId = url.searchParams.get('groupId');

    const db = getDb();
    const allProfiles = await db.select().from(profiles);
    const finalGames = await db.select().from(games).where(eq(games.status, 'final'));
    const scopedGames =
      groupId === null || groupId === '' ? finalGames : finalGames.filter((g) => g.groupId === groupId);
    const gameIds = new Set(scopedGames.map((g) => g.id));

    const allStats = await db.select().from(playerGameStats);
    const scopedStats = allStats.filter((s) => gameIds.has(s.gameId));
    const aggregates = aggregatePlayerStats(scopedStats);

    // Facility-wide: everyone with a profile. Group scope: players who appear in that group's games,
    // plus still show ratings for those players only (avoids empty-group noise from all customers).
    let candidates = allProfiles;
    if (groupId) {
      const ids = new Set(scopedStats.map((s) => s.profileId));
      candidates = allProfiles.filter((p) => ids.has(p.id));
    }

    const players: LeaderboardPlayer[] = candidates.map((p) => {
      const stats = aggregates.get(p.id);
      return {
        profileId: p.id,
        displayName: p.displayName?.trim() || 'Player',
        rating: p.rating,
        gamesPlayed: stats?.gamesPlayed ?? 0,
        points: stats?.points ?? 0,
        rebounds: stats?.rebounds ?? 0,
        assists: stats?.assists ?? 0,
      };
    });

    const ranked = rankLeaderboard(players);
    return Response.json({
      scope: groupId ? { type: 'group', groupId } : { type: 'facility' },
      leaderboard: ranked,
    });
  } catch (error) {
    return jsonError(error);
  }
}
