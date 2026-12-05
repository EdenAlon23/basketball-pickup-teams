import { eq } from 'drizzle-orm';
import { getDb } from '@/db';
import { games, playerGameStats, profiles } from '@/db/schema';
import { jsonError, requireProfile } from '@/lib/auth';
import { toBoxScoreDto, toGameDto } from '@/models/game';

type RouteContext = { params: Promise<{ id: string }> };

/** Game detail with box-score lines (NBA-app style personal/game view). */
export async function GET(_request: Request, context: RouteContext) {
  try {
    await requireProfile();
    const { id } = await context.params;
    const db = getDb();

    const game = await db.query.games.findFirst({
      where: eq(games.id, id),
    });
    if (!game) {
      return Response.json({ error: 'Game not found' }, { status: 404 });
    }

    const stats = await db.select().from(playerGameStats).where(eq(playerGameStats.gameId, id));
    const profileIds = [...new Set(stats.map((s) => s.profileId))];
    const nameById = new Map<string, string | null>();
    for (const profileId of profileIds) {
      const profile = await db.query.profiles.findFirst({
        where: eq(profiles.id, profileId),
      });
      nameById.set(profileId, profile?.displayName ?? null);
    }

    return Response.json({
      game: toGameDto(game),
      boxScores: stats.map((row) => toBoxScoreDto(row, nameById.get(row.profileId) ?? null)),
    });
  } catch (error) {
    return jsonError(error);
  }
}
