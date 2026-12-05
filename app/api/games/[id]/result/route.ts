import { eq, inArray } from 'drizzle-orm';
import { getDb } from '@/db';
import { games, playerGameStats, profiles, ratingHistory, reservations, type GameWinner } from '@/db/schema';
import { validateBoxScores, type BoxScoreLine } from '@/domain/boxScore';
import { applyGameResult, type RatedPlayer } from '@/domain/rating';
import { jsonError, requireProfile } from '@/lib/auth';
import { canRecordGameResult } from '@/lib/gameAccess';
import { toBoxScoreDto, toGameDto } from '@/models/game';

type RouteContext = { params: Promise<{ id: string }> };

function parseWinner(value: unknown): GameWinner | null {
  if (value === 'team_a' || value === 'team_b' || value === 'draw') {
    return value;
  }
  return null;
}

function parseBoxScoreLines(raw: unknown): BoxScoreLine[] | null {
  if (!Array.isArray(raw)) {
    return null;
  }
  const lines: BoxScoreLine[] = [];
  for (const item of raw) {
    if (typeof item !== 'object' || item === null) {
      return null;
    }
    const row = item as Record<string, unknown>;
    const profileId = typeof row.profileId === 'string' ? row.profileId : '';
    const team = row.team;
    const points = row.points;
    if (team !== 'team_a' && team !== 'team_b') {
      return null;
    }
    if (typeof points !== 'number') {
      return null;
    }
    const line: BoxScoreLine = {
      profileId,
      team,
      points,
    };
    if (typeof row.rebounds === 'number' || row.rebounds === null) {
      line.rebounds = row.rebounds;
    }
    if (typeof row.assists === 'number' || row.assists === null) {
      line.assists = row.assists;
    }
    lines.push(line);
  }
  return lines;
}

/**
 * Finalize a pending game: persist box scores, apply zero-sum rating updates,
 * append rating_history. Ratings are never writable from the client directly.
 */
export async function POST(request: Request, context: RouteContext) {
  try {
    const profile = await requireProfile();
    const { id: gameId } = await context.params;
    const body: unknown = await request.json();
    if (typeof body !== 'object' || body === null) {
      return Response.json({ error: 'Invalid body' }, { status: 400 });
    }
    const record = body as Record<string, unknown>;
    const winner = parseWinner(record.winner);
    if (!winner) {
      return Response.json({ error: 'winner must be team_a, team_b, or draw' }, { status: 400 });
    }
    const parsedLines = parseBoxScoreLines(record.boxScores);
    if (!parsedLines) {
      return Response.json({ error: 'boxScores must be an array of line objects' }, { status: 400 });
    }

    const validated = validateBoxScores(parsedLines);
    if (!validated.ok) {
      return Response.json({ error: 'Invalid box scores', details: validated.error }, { status: 400 });
    }

    const db = getDb();
    const game = await db.query.games.findFirst({
      where: eq(games.id, gameId),
    });
    if (!game) {
      return Response.json({ error: 'Game not found' }, { status: 404 });
    }
    if (game.status === 'final') {
      return Response.json({ error: 'Game result already recorded' }, { status: 409 });
    }

    const reservation = await db.query.reservations.findFirst({
      where: eq(reservations.id, game.reservationId),
    });
    if (!reservation) {
      return Response.json({ error: 'Linked reservation not found' }, { status: 404 });
    }

    const isCreator = reservation.createdByProfileId === profile.id;
    if (!canRecordGameResult(profile.role, { isReservationCreator: isCreator })) {
      return Response.json({ error: 'Not allowed to record this game result' }, { status: 403 });
    }

    const profileIds = validated.value.map((line) => line.profileId);
    const rosterProfiles = await db.select().from(profiles).where(inArray(profiles.id, profileIds));
    if (rosterProfiles.length !== profileIds.length) {
      return Response.json({ error: 'One or more profileIds were not found' }, { status: 400 });
    }

    const ratingById = new Map(rosterProfiles.map((p) => [p.id, p.rating]));
    const nameById = new Map(rosterProfiles.map((p) => [p.id, p.displayName]));
    const roster: RatedPlayer[] = validated.value.map((line) => ({
      profileId: line.profileId,
      team: line.team,
      rating: ratingById.get(line.profileId) ?? 5,
    }));

    const ratingResult = applyGameResult(roster, winner, 1);
    if (!ratingResult.ok) {
      return Response.json({ error: 'Invalid rating update', details: ratingResult.error }, { status: 400 });
    }

    // Persist box scores, rating history, profile ratings, and finalize the game.
    // Neon HTTP driver has no interactive transaction here — sequential writes.
    await db.insert(playerGameStats).values(
      validated.value.map((line) => ({
        gameId,
        profileId: line.profileId,
        team: line.team,
        points: line.points,
        rebounds: line.rebounds ?? null,
        assists: line.assists ?? null,
      })),
    );

    if (ratingResult.value.updates.length > 0) {
      await db.insert(ratingHistory).values(
        ratingResult.value.updates.map((u) => ({
          profileId: u.profileId,
          gameId,
          ratingBefore: u.ratingBefore,
          ratingAfter: u.ratingAfter,
          delta: u.delta,
        })),
      );

      for (const update of ratingResult.value.updates) {
        await db
          .update(profiles)
          .set({ rating: update.ratingAfter, updatedAt: new Date() })
          .where(eq(profiles.id, update.profileId));
      }
    }

    const [finalized] = await db
      .update(games)
      .set({
        status: 'final',
        winner,
        recordedByProfileId: profile.id,
        updatedAt: new Date(),
      })
      .where(eq(games.id, gameId))
      .returning();

    if (!finalized) {
      return Response.json({ error: 'Failed to finalize game' }, { status: 500 });
    }

    const stats = await db.select().from(playerGameStats).where(eq(playerGameStats.gameId, gameId));

    return Response.json({
      game: toGameDto(finalized),
      boxScores: stats.map((row) => toBoxScoreDto(row, nameById.get(row.profileId) ?? null)),
      ratingUpdates: ratingResult.value.updates,
    });
  } catch (error) {
    return jsonError(error);
  }
}
