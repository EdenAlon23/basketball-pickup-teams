import { eq } from 'drizzle-orm';
import { getDb } from '@/db';
import { courts, profiles, reservations } from '@/db/schema';
import { jsonError, requireProfile } from '@/lib/auth';
import { canCancelReservation } from '@/lib/reservationAccess';
import { isValidE164 } from '@/domain/smsMessage';
import { sendBookingSms } from '@/services/twilioSms';

type RouteContext = { params: Promise<{ id: string }> };

/**
 * POST /api/reservations/:id/sms
 * Body: { kind?: 'confirmation' | 'reminder', toPhone?: string }
 * Uses body phone, else profile phone when smsOptIn. Staff or creator only.
 */
export async function POST(request: Request, context: RouteContext) {
  try {
    const profile = await requireProfile();
    const { id } = await context.params;
    if (!id) {
      return Response.json({ error: 'id is required' }, { status: 400 });
    }

    const body: unknown = await request.json().catch(() => ({}));
    const record = typeof body === 'object' && body !== null ? (body as Record<string, unknown>) : {};
    const kind = record.kind === 'reminder' ? 'reminder' : 'confirmation';
    const toPhoneRaw = typeof record.toPhone === 'string' ? record.toPhone : null;

    const db = getDb();
    const existing = await db.query.reservations.findFirst({ where: eq(reservations.id, id) });
    if (!existing) {
      return Response.json({ error: 'Reservation not found' }, { status: 404 });
    }

    const isCreator = existing.createdByProfileId === profile.id;
    if (!canCancelReservation(profile.role, { isCreator })) {
      return Response.json({ error: 'Not allowed to SMS for this reservation' }, { status: 403 });
    }

    let toPhone = toPhoneRaw;
    if (!toPhone) {
      const ownerId = existing.createdByProfileId ?? profile.id;
      const owner = await db.query.profiles.findFirst({ where: eq(profiles.id, ownerId) });
      if (!owner?.smsOptIn || !owner.phoneE164) {
        return Response.json(
          {
            error: 'No destination phone. Pass toPhone or set profile phoneE164 with smsOptIn.',
            code: 'NO_PHONE',
          },
          { status: 400 },
        );
      }
      toPhone = owner.phoneE164;
    }

    if (!isValidE164(toPhone)) {
      return Response.json({ error: 'toPhone must be E.164', code: 'INVALID_PHONE' }, { status: 400 });
    }

    const court = await db.query.courts.findFirst({ where: eq(courts.id, existing.courtId) });
    if (!court) {
      return Response.json({ error: 'Court not found' }, { status: 404 });
    }

    const result = await sendBookingSms({
      kind,
      toPhone,
      courtName: court.name,
      startsAt: existing.startsAt,
      endsAt: existing.endsAt,
      title: existing.title,
      sessionType: existing.sessionType,
    });

    if (!result.ok) {
      const status = result.code === 'NOT_CONFIGURED' ? 503 : result.code === 'INVALID_INPUT' ? 400 : 502;
      return Response.json({ error: result.message, code: result.code }, { status });
    }

    return Response.json({ ok: true, sid: result.sid, kind });
  } catch (error) {
    return jsonError(error);
  }
}
