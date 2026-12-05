import { and, asc, eq, gte, lt, ne } from 'drizzle-orm';
import { getDb } from '@/db';
import { individuals, reservations, type ReservationPartyType, type ReservationSessionType } from '@/db/schema';
import { validateReservationSlot, type ExistingReservation } from '@/domain/bookingConflict';
import { jsonError, requireProfile } from '@/lib/auth';
import { canCreateReservation } from '@/lib/reservationAccess';
import { toReservationDto } from '@/models/reservation';

function parseDayBounds(day: string): { start: Date; end: Date } | null {
  // Expect YYYY-MM-DD (UTC day window for the vertical slice).
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) {
    return null;
  }
  const start = new Date(`${day}T00:00:00.000Z`);
  if (Number.isNaN(start.getTime())) {
    return null;
  }
  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 1);
  return { start, end };
}

export async function GET(request: Request) {
  try {
    await requireProfile();
    const url = new URL(request.url);
    const day = url.searchParams.get('day');
    const courtId = url.searchParams.get('courtId');

    const db = getDb();
    const filters = [];

    if (day) {
      const bounds = parseDayBounds(day);
      if (!bounds) {
        return Response.json({ error: 'day must be YYYY-MM-DD' }, { status: 400 });
      }
      // Reservations that intersect the UTC day window.
      filters.push(lt(reservations.startsAt, bounds.end));
      filters.push(gte(reservations.endsAt, bounds.start));
    }
    if (courtId) {
      filters.push(eq(reservations.courtId, courtId));
    }

    const rows =
      filters.length > 0
        ? await db
            .select()
            .from(reservations)
            .where(and(...filters))
            .orderBy(asc(reservations.startsAt))
        : await db.select().from(reservations).orderBy(asc(reservations.startsAt));

    return Response.json({ reservations: rows.map(toReservationDto) });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    const profile = await requireProfile();
    const body: unknown = await request.json();
    if (typeof body !== 'object' || body === null) {
      return Response.json({ error: 'Invalid body' }, { status: 400 });
    }
    const record = body as Record<string, unknown>;

    const courtId = typeof record.courtId === 'string' ? record.courtId : '';
    const startsAtRaw = typeof record.startsAt === 'string' ? record.startsAt : '';
    const endsAtRaw = typeof record.endsAt === 'string' ? record.endsAt : '';
    const partyType = record.partyType;
    const sessionType: ReservationSessionType = record.sessionType === 'pickup' ? 'pickup' : 'facility';
    const title = typeof record.title === 'string' ? record.title.trim() : null;

    if (!courtId || !startsAtRaw || !endsAtRaw) {
      return Response.json({ error: 'courtId, startsAt, and endsAt are required' }, { status: 400 });
    }
    if (partyType !== 'group' && partyType !== 'individual') {
      return Response.json({ error: 'partyType must be group or individual' }, { status: 400 });
    }

    const startsAt = new Date(startsAtRaw);
    const endsAt = new Date(endsAtRaw);
    if (Number.isNaN(startsAt.getTime()) || Number.isNaN(endsAt.getTime())) {
      return Response.json({ error: 'startsAt and endsAt must be ISO datetimes' }, { status: 400 });
    }

    const db = getDb();
    let groupId: string | null = null;
    let individualId: string | null = null;
    let forOwnIndividual = false;

    if (partyType === 'group') {
      if (profile.role !== 'staff') {
        return Response.json({ error: 'Only staff can create group reservations' }, { status: 403 });
      }
      groupId = typeof record.groupId === 'string' ? record.groupId : '';
      if (!groupId) {
        return Response.json({ error: 'groupId is required for group parties' }, { status: 400 });
      }
    } else {
      individualId = typeof record.individualId === 'string' ? record.individualId : '';
      if (!individualId) {
        // Self-serve: ensure a linked individual exists for this profile.
        const linked = await db.query.individuals.findFirst({
          where: eq(individuals.profileId, profile.id),
        });
        if (linked) {
          individualId = linked.id;
        } else {
          const displayName = profile.displayName?.trim() || 'Player';
          const [createdIndividual] = await db
            .insert(individuals)
            .values({ displayName, profileId: profile.id })
            .returning();
          if (!createdIndividual) {
            return Response.json({ error: 'Failed to create individual' }, { status: 500 });
          }
          individualId = createdIndividual.id;
        }
      }

      if (!individualId) {
        return Response.json({ error: 'individualId is required for individual parties' }, { status: 400 });
      }

      const party = await db.query.individuals.findFirst({
        where: eq(individuals.id, individualId),
      });
      if (!party) {
        return Response.json({ error: 'Individual not found' }, { status: 404 });
      }
      forOwnIndividual = party.profileId === profile.id;
    }

    if (!canCreateReservation(profile.role, { forOwnIndividual })) {
      return Response.json({ error: 'Not allowed to create this reservation' }, { status: 403 });
    }

    const peers = await db
      .select()
      .from(reservations)
      .where(and(eq(reservations.courtId, courtId), ne(reservations.status, 'cancelled')));

    const existing: ExistingReservation[] = peers.map((row) => ({
      id: row.id,
      courtId: row.courtId,
      startsAt: row.startsAt,
      endsAt: row.endsAt,
      status: row.status,
    }));

    const slot = validateReservationSlot({ courtId, startsAt, endsAt }, existing);
    if (!slot.ok) {
      if (slot.code === 'INVALID_RANGE') {
        return Response.json({ error: 'Invalid time range', code: slot.code }, { status: 400 });
      }
      return Response.json(
        {
          error: 'Court is already booked for that time',
          code: slot.code,
          conflictingIds: slot.conflictingIds,
        },
        { status: 409 },
      );
    }

    const typedParty: ReservationPartyType = partyType;
    const [created] = await db
      .insert(reservations)
      .values({
        courtId,
        partyType: typedParty,
        groupId,
        individualId,
        startsAt,
        endsAt,
        sessionType,
        title: title && title.length > 0 ? title : null,
        createdByProfileId: profile.id,
        status: 'active',
      })
      .returning();

    if (!created) {
      return Response.json({ error: 'Failed to create reservation' }, { status: 500 });
    }
    return Response.json({ reservation: toReservationDto(created) }, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}
