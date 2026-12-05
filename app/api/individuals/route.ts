import { and, asc, eq } from 'drizzle-orm';
import { getDb } from '@/db';
import { individuals } from '@/db/schema';
import { jsonError, requireProfile, requireStaffProfile } from '@/lib/auth';
import { canMutateParties } from '@/lib/reservationAccess';

export async function GET() {
  try {
    await requireProfile();
    const db = getDb();
    const rows = await db.select().from(individuals).orderBy(asc(individuals.displayName));
    return Response.json({ individuals: rows });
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
    const displayName = typeof record.displayName === 'string' ? record.displayName.trim() : '';
    if (!displayName) {
      return Response.json({ error: 'displayName is required' }, { status: 400 });
    }
    const profileId = typeof record.profileId === 'string' ? record.profileId : null;

    const db = getDb();
    const [created] = await db
      .insert(individuals)
      .values({
        displayName,
        profileId,
      })
      .returning();
    return Response.json({ individual: created }, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}

/** Ensure the signed-in customer has a linked individual row for self-serve booking. */
export async function PUT() {
  try {
    const profile = await requireProfile();
    const db = getDb();
    const existing = await db.query.individuals.findFirst({
      where: and(eq(individuals.profileId, profile.id)),
    });
    if (existing) {
      return Response.json({ individual: existing });
    }

    const displayName = profile.displayName?.trim() || 'Player';
    const [created] = await db
      .insert(individuals)
      .values({
        displayName,
        profileId: profile.id,
      })
      .returning();
    return Response.json({ individual: created }, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}
