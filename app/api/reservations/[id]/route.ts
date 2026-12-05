import { eq } from 'drizzle-orm';
import { getDb } from '@/db';
import { reservations } from '@/db/schema';
import { jsonError, requireProfile } from '@/lib/auth';
import { canCancelReservation } from '@/lib/reservationAccess';
import { toReservationDto } from '@/models/reservation';
import { deleteGoogleCalendarEvent, readGoogleCalendarConfig } from '@/services/googleCalendar';

type RouteContext = { params: Promise<{ id: string }> };

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const profile = await requireProfile();
    const { id } = await context.params;
    if (!id) {
      return Response.json({ error: 'id is required' }, { status: 400 });
    }

    const db = getDb();
    const existing = await db.query.reservations.findFirst({
      where: eq(reservations.id, id),
    });
    if (!existing) {
      return Response.json({ error: 'Reservation not found' }, { status: 404 });
    }
    if (existing.status === 'cancelled') {
      return Response.json({ reservation: toReservationDto(existing) });
    }

    const isCreator = existing.createdByProfileId === profile.id;
    if (!canCancelReservation(profile.role, { isCreator })) {
      return Response.json({ error: 'Not allowed to cancel this reservation' }, { status: 403 });
    }

    if (existing.googleCalendarEventId && readGoogleCalendarConfig()) {
      await deleteGoogleCalendarEvent(existing.googleCalendarEventId);
    }

    const [updated] = await db
      .update(reservations)
      .set({ status: 'cancelled', updatedAt: new Date() })
      .where(eq(reservations.id, id))
      .returning();

    if (!updated) {
      return Response.json({ error: 'Reservation not found' }, { status: 404 });
    }
    return Response.json({ reservation: toReservationDto(updated) });
  } catch (error) {
    return jsonError(error);
  }
}
