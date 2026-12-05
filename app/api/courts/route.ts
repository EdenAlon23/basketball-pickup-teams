import { asc, eq } from 'drizzle-orm';
import { getDb } from '@/db';
import { courts } from '@/db/schema';
import { jsonError, requireProfile, requireStaffProfile } from '@/lib/auth';
import { canMutateCourts } from '@/lib/reservationAccess';

export async function GET() {
  try {
    await requireProfile();
    const db = getDb();
    const rows = await db.select().from(courts).orderBy(asc(courts.name));
    return Response.json({ courts: rows });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    const profile = await requireStaffProfile();
    if (!canMutateCourts(profile.role)) {
      return Response.json({ error: 'Staff role required' }, { status: 403 });
    }

    const body: unknown = await request.json();
    if (typeof body !== 'object' || body === null) {
      return Response.json({ error: 'Invalid body' }, { status: 400 });
    }
    const record = body as Record<string, unknown>;
    const name = typeof record.name === 'string' ? record.name.trim() : '';
    if (!name) {
      return Response.json({ error: 'name is required' }, { status: 400 });
    }
    const locationNotes = typeof record.locationNotes === 'string' ? record.locationNotes.trim() : null;
    const active = typeof record.active === 'boolean' ? record.active : true;

    const db = getDb();
    const [created] = await db
      .insert(courts)
      .values({
        name,
        locationNotes: locationNotes && locationNotes.length > 0 ? locationNotes : null,
        active,
      })
      .returning();

    return Response.json({ court: created }, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}

/** PATCH-style activate/deactivate via POST body is deferred; staff POST creates only. */
export async function PUT(request: Request) {
  try {
    const profile = await requireStaffProfile();
    if (!canMutateCourts(profile.role)) {
      return Response.json({ error: 'Staff role required' }, { status: 403 });
    }

    const body: unknown = await request.json();
    if (typeof body !== 'object' || body === null) {
      return Response.json({ error: 'Invalid body' }, { status: 400 });
    }
    const record = body as Record<string, unknown>;
    const id = typeof record.id === 'string' ? record.id : '';
    if (!id) {
      return Response.json({ error: 'id is required' }, { status: 400 });
    }

    const patch: { name?: string; locationNotes?: string | null; active?: boolean; updatedAt: Date } = {
      updatedAt: new Date(),
    };
    if (typeof record.name === 'string' && record.name.trim()) {
      patch.name = record.name.trim();
    }
    if (record.locationNotes === null) {
      patch.locationNotes = null;
    } else if (typeof record.locationNotes === 'string') {
      patch.locationNotes = record.locationNotes.trim();
    }
    if (typeof record.active === 'boolean') {
      patch.active = record.active;
    }

    const db = getDb();
    const [updated] = await db.update(courts).set(patch).where(eq(courts.id, id)).returning();
    if (!updated) {
      return Response.json({ error: 'Court not found' }, { status: 404 });
    }
    return Response.json({ court: updated });
  } catch (error) {
    return jsonError(error);
  }
}
