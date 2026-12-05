import { asc } from 'drizzle-orm';
import { getDb } from '@/db';
import { groups } from '@/db/schema';
import { jsonError, requireProfile, requireStaffProfile } from '@/lib/auth';
import { canMutateParties } from '@/lib/reservationAccess';

export async function GET() {
  try {
    await requireProfile();
    const db = getDb();
    const rows = await db.select().from(groups).orderBy(asc(groups.name));
    return Response.json({ groups: rows });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    const profile = await requireStaffProfile();
    if (!canMutateParties(profile.role)) {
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

    const db = getDb();
    const [created] = await db.insert(groups).values({ name }).returning();
    return Response.json({ group: created }, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}
