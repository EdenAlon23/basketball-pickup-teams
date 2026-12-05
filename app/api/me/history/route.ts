import { eq } from 'drizzle-orm';
import { getDb } from '@/db';
import { games, playerGameStats } from '@/db/schema';
import { jsonError, requireProfile } from '@/lib/auth';
import { toBoxScoreDto, toGameDto } from '@/models/game';

/** Personal game history with box scores for the signed-in profile. */
export async function GET() {
  try {
    const profile = await requireProfile();
    const db = getDb();

    const myStats = await db.select().from(playerGameStats).where(eq(playerGameStats.profileId, profile.id));

    const gameIds = [...new Set(myStats.map((s) => s.gameId))];
    const history: {
      game: ReturnType<typeof toGameDto>;
      boxScore: ReturnType<typeof toBoxScoreDto>;
    }[] = [];

    for (const gameId of gameIds) {
      const game = await db.query.games.findFirst({
        where: eq(games.id, gameId),
      });
      if (!game) {
        continue;
      }
      const line = myStats.find((s) => s.gameId === gameId);
      if (!line) {
        continue;
      }
      history.push({
        game: toGameDto(game),
        boxScore: toBoxScoreDto(line, profile.displayName),
      });
    }

    history.sort((a, b) => {
      const aTime = a.game.playedAt ?? a.game.createdAt;
      const bTime = b.game.playedAt ?? b.game.createdAt;
      return bTime.localeCompare(aTime);
    });

    return Response.json({
      profileId: profile.id,
      displayName: profile.displayName,
      rating: profile.rating,
      history,
    });
  } catch (error) {
    return jsonError(error);
  }
}
