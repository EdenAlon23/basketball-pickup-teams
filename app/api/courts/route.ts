import { asc, eq } from 'drizzle-orm';
import { getDb } from '@/db';
import { courts } from '@/db/schema';
import { jsonError, requireProfile, requireStaffProfile } from '@/lib/auth';
import { canMutateCourts } from '@/lib/reservationAccess';
import { formatCoordText, toCourtDto } from '@/models/court';

function readOptionalString(record: Record<string, unknown>, key: string): string | null | undefined {
  if (!(key in record)) {
    return undefined;
  }
  const value = record[key];
  if (value === null) {
    return null;
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
  }
  return undefined;
}

function readOptionalCoord(record: Record<string, unknown>, key: string): string | null | undefined {
  if (!(key in record)) {
    return undefined;
  }
  const value = record[key];
  if (value === null) {
    return null;
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    return formatCoordText(value);
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) {
      return null;
    }
    const n = Number(trimmed);
    return Number.isFinite(n) ? formatCoordText(n) : undefined;
  }
  return undefined;
}

export async function GET() {
  try {
    await requireProfile();
    const db = getDb();
    const rows = await db.select().from(courts).orderBy(asc(courts.name));
    return Response.json({ courts: rows.map(toCourtDto) });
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
    const locationNotes = readOptionalString(record, 'locationNotes');
    const placeId = readOptionalString(record, 'placeId');
    const latitude = readOptionalCoord(record, 'latitude');
    const longitude = readOptionalCoord(record, 'longitude');
    if (latitude === undefined && typeof record.latitude === 'string' && record.latitude.trim()) {
      return Response.json({ error: 'latitude must be a finite number' }, { status: 400 });
    }
    if (longitude === undefined && typeof record.longitude === 'string' && record.longitude.trim()) {
      return Response.json({ error: 'longitude must be a finite number' }, { status: 400 });
    }
    const active = typeof record.active === 'boolean' ? record.active : true;
    const isOutdoor = typeof record.isOutdoor === 'boolean' ? record.isOutdoor : false;

    const db = getDb();
    const [created] = await db
      .insert(courts)
      .values({
        name,
        locationNotes: locationNotes === undefined ? null : locationNotes,
        placeId: placeId === undefined ? null : placeId,
        latitude: latitude === undefined ? null : latitude,
        longitude: longitude === undefined ? null : longitude,
        isOutdoor,
        active,
      })
      .returning();

    if (!created) {
      return Response.json({ error: 'Failed to create court' }, { status: 500 });
    }
    return Response.json({ court: toCourtDto(created) }, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}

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

    const patch: {
      name?: string;
      locationNotes?: string | null;
      placeId?: string | null;
      latitude?: string | null;
      longitude?: string | null;
      isOutdoor?: boolean;
      active?: boolean;
      updatedAt: Date;
    } = {
      updatedAt: new Date(),
    };
    if (typeof record.name === 'string' && record.name.trim()) {
      patch.name = record.name.trim();
    }
    const locationNotes = readOptionalString(record, 'locationNotes');
    if (locationNotes !== undefined) {
      patch.locationNotes = locationNotes;
    }
    const placeId = readOptionalString(record, 'placeId');
    if (placeId !== undefined) {
      patch.placeId = placeId;
    }
    const latitude = readOptionalCoord(record, 'latitude');
    if ('latitude' in record) {
      if (latitude === undefined && record.latitude !== null) {
        return Response.json({ error: 'latitude must be a finite number' }, { status: 400 });
      }
      patch.latitude = latitude ?? null;
    }
    const longitude = readOptionalCoord(record, 'longitude');
    if ('longitude' in record) {
      if (longitude === undefined && record.longitude !== null) {
        return Response.json({ error: 'longitude must be a finite number' }, { status: 400 });
      }
      patch.longitude = longitude ?? null;
    }
    if (typeof record.isOutdoor === 'boolean') {
      patch.isOutdoor = record.isOutdoor;
    }
    if (typeof record.active === 'boolean') {
      patch.active = record.active;
    }

    const db = getDb();
    const [updated] = await db.update(courts).set(patch).where(eq(courts.id, id)).returning();
    if (!updated) {
      return Response.json({ error: 'Court not found' }, { status: 404 });
    }
    return Response.json({ court: toCourtDto(updated) });
  } catch (error) {
    return jsonError(error);
  }
}
