import { eq } from 'drizzle-orm';
import { getDb } from '@/db';
import { games, reservations } from '@/db/schema';
import { jsonError, requireProfile } from '@/lib/auth';
import { canRecordGameResult } from '@/lib/gameAccess';
import { toGameDto } from '@/models/game';

/** Create a pending game for a pickup reservation (one game per reservation). */
export async function POST(request: Request) {
  try {
    const profile = await requireProfile();
    const body: unknown = await request.json();
    if (typeof body !== 'object' || body === null) {
      return Response.json({ error: 'Invalid body' }, { status: 400 });
    }
    const record = body as Record<string, unknown>;
    const reservationId = typeof record.reservationId === 'string' ? record.reservationId : '';
    if (!reservationId) {
      return Response.json({ error: 'reservationId is required' }, { status: 400 });
    }

    const db = getDb();
    const reservation = await db.query.reservations.findFirst({
      where: eq(reservations.id, reservationId),
    });
    if (!reservation) {
      return Response.json({ error: 'Reservation not found' }, { status: 404 });
    }
    if (reservation.sessionType !== 'pickup') {
      return Response.json({ error: 'Games can only be created for pickup sessions' }, { status: 400 });
    }
    if (reservation.status === 'cancelled') {
      return Response.json({ error: 'Cannot create a game for a cancelled reservation' }, { status: 400 });
    }

    const isCreator = reservation.createdByProfileId === profile.id;
    if (!canRecordGameResult(profile.role, { isReservationCreator: isCreator })) {
      return Response.json({ error: 'Not allowed to create a game for this reservation' }, { status: 403 });
    }

    const existing = await db.query.games.findFirst({
      where: eq(games.reservationId, reservationId),
    });
    if (existing) {
      return Response.json({ game: toGameDto(existing) }, { status: 200 });
    }

    const [created] = await db
      .insert(games)
      .values({
        reservationId,
        groupId: reservation.groupId,
        status: 'pending',
        playedAt: reservation.startsAt,
      })
      .returning();

    if (!created) {
      return Response.json({ error: 'Failed to create game' }, { status: 500 });
    }
    return Response.json({ game: toGameDto(created) }, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}

/** List games; optional ?groupId= and ?status= filters. */
export async function GET(request: Request) {
  try {
    await requireProfile();
    const url = new URL(request.url);
    const groupId = url.searchParams.get('groupId');
    const status = url.searchParams.get('status');

    const db = getDb();
    let rows = await db.select().from(games);

    if (groupId) {
      rows = rows.filter((row) => row.groupId === groupId);
    }
    if (status === 'pending' || status === 'final') {
      rows = rows.filter((row) => row.status === status);
    }

    rows.sort((a, b) => {
      const aTime = a.playedAt?.getTime() ?? a.createdAt.getTime();
      const bTime = b.playedAt?.getTime() ?? b.createdAt.getTime();
      return bTime - aTime;
    });

    return Response.json({ games: rows.map(toGameDto) });
  } catch (error) {
    return jsonError(error);
  }
}
