import { eq } from 'drizzle-orm';
import { getDb } from '@/db';
import { profiles } from '@/db/schema';
import { normalizeE164 } from '@/domain/smsMessage';
import { jsonError, requireProfile } from '@/lib/auth';

/** Current app profile for UI (authoritative Neon role + SMS opt-in). */
export async function GET() {
  try {
    const profile = await requireProfile();
    return Response.json({
      id: profile.id,
      role: profile.role,
      displayName: profile.displayName,
      rating: profile.rating,
      phoneE164: profile.phoneE164,
      smsOptIn: profile.smsOptIn,
    });
  } catch (error) {
    return jsonError(error);
  }
}

/**
 * PATCH /api/me — update SMS opt-in phone for Twilio reminders.
 * Body: { phoneE164?: string | null, smsOptIn?: boolean, displayName?: string }
 */
export async function PATCH(request: Request) {
  try {
    const profile = await requireProfile();
    const body: unknown = await request.json();
    if (typeof body !== 'object' || body === null) {
      return Response.json({ error: 'Invalid body' }, { status: 400 });
    }
    const record = body as Record<string, unknown>;

    const patch: {
      phoneE164?: string | null;
      smsOptIn?: boolean;
      displayName?: string | null;
      updatedAt: Date;
    } = { updatedAt: new Date() };

    if ('phoneE164' in record) {
      if (record.phoneE164 === null || record.phoneE164 === '') {
        patch.phoneE164 = null;
      } else if (typeof record.phoneE164 === 'string') {
        const normalized = normalizeE164(record.phoneE164);
        if (!normalized) {
          return Response.json({ error: 'phoneE164 must be E.164', code: 'INVALID_PHONE' }, { status: 400 });
        }
        patch.phoneE164 = normalized;
      } else {
        return Response.json({ error: 'phoneE164 must be a string or null' }, { status: 400 });
      }
    }

    if (typeof record.smsOptIn === 'boolean') {
      patch.smsOptIn = record.smsOptIn;
    }

    if ('displayName' in record) {
      if (record.displayName === null) {
        patch.displayName = null;
      } else if (typeof record.displayName === 'string') {
        const trimmed = record.displayName.trim();
        patch.displayName = trimmed.length > 0 ? trimmed : null;
      }
    }

    const db = getDb();
    const [updated] = await db.update(profiles).set(patch).where(eq(profiles.id, profile.id)).returning();
    if (!updated) {
      return Response.json({ error: 'Profile not found' }, { status: 404 });
    }

    return Response.json({
      id: updated.id,
      role: updated.role,
      displayName: updated.displayName,
      rating: updated.rating,
      phoneE164: updated.phoneE164,
      smsOptIn: updated.smsOptIn,
    });
  } catch (error) {
    return jsonError(error);
  }
}
