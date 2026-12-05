import { eq } from 'drizzle-orm';
import { getDb } from '@/db';
import { courts, reservations } from '@/db/schema';
import { jsonError, requireProfile } from '@/lib/auth';
import { canCancelReservation } from '@/lib/reservationAccess';
import { toReservationDto } from '@/models/reservation';
import { syncReservationToGoogleCalendar } from '@/services/googleCalendar';

type RouteContext = { params: Promise<{ id: string }> };

/**
 * POST /api/reservations/:id/calendar-sync
 * Create/update a Google Calendar event for the reservation when configured.
 * Staff or reservation creator only.
 */
export async function POST(_request: Request, context: RouteContext) {
  try {
    const profile = await requireProfile();
    const { id } = await context.params;
    if (!id) {
      return Response.json({ error: 'id is required' }, { status: 400 });
    }

    const db = getDb();
    const existing = await db.query.reservations.findFirst({ where: eq(reservations.id, id) });
    if (!existing) {
      return Response.json({ error: 'Reservation not found' }, { status: 404 });
    }

    const isCreator = existing.createdByProfileId === profile.id;
    if (!canCancelReservation(profile.role, { isCreator })) {
      return Response.json({ error: 'Not allowed to sync this reservation' }, { status: 403 });
    }

    const court = await db.query.courts.findFirst({ where: eq(courts.id, existing.courtId) });
    if (!court) {
      return Response.json({ error: 'Court not found' }, { status: 404 });
    }

    const sync = await syncReservationToGoogleCalendar(
      {
        id: existing.id,
        title: existing.title,
        startsAt: existing.startsAt,
        endsAt: existing.endsAt,
        sessionType: existing.sessionType,
        courtName: court.name,
        locationNotes: court.locationNotes,
        status: existing.status,
      },
      { existingEventId: existing.googleCalendarEventId },
    );

    if (!sync.ok) {
      const status = sync.code === 'NOT_CONFIGURED' ? 503 : sync.code === 'INVALID_INPUT' ? 400 : 502;
      return Response.json({ error: sync.message, code: sync.code }, { status });
    }

    const [updated] = await db
      .update(reservations)
      .set({ googleCalendarEventId: sync.eventId, updatedAt: new Date() })
      .where(eq(reservations.id, id))
      .returning();

    return Response.json({
      reservation: toReservationDto(updated ?? existing),
      calendar: { eventId: sync.eventId, htmlLink: sync.htmlLink ?? null },
    });
  } catch (error) {
    return jsonError(error);
  }
}
