import { auth, currentUser } from '@clerk/nextjs/server';
import { eq } from 'drizzle-orm';
import { getDb } from '@/db';
import { profiles, type Profile, type UserRole } from '@/db/schema';
import { defaultRoleForNewUser } from '@/lib/roles';

export type AuthedProfile = Profile;

export class AuthError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'AuthError';
    this.status = status;
  }
}

/**
 * Require a Clerk session and return (or create) the linked Neon profile.
 * Role authority is `profiles.role` (spec-v2 / CLAUDE.md).
 */
export async function requireProfile(): Promise<AuthedProfile> {
  const session = await auth();
  const userId = session.userId;
  if (!userId) {
    throw new AuthError(401, 'Sign in required');
  }

  const db = getDb();
  const existing = await db.query.profiles.findFirst({
    where: eq(profiles.clerkUserId, userId),
  });
  if (existing) {
    return existing;
  }

  const user = await currentUser();
  const displayName = user?.fullName ?? user?.username ?? user?.primaryEmailAddress?.emailAddress ?? null;

  const [created] = await db
    .insert(profiles)
    .values({
      clerkUserId: userId,
      role: defaultRoleForNewUser(),
      displayName,
    })
    .returning();

  if (!created) {
    throw new AuthError(500, 'Failed to create profile');
  }
  return created;
}

export async function requireStaffProfile(): Promise<AuthedProfile> {
  const profile = await requireProfile();
  if (profile.role !== 'staff') {
    throw new AuthError(403, 'Staff role required');
  }
  return profile;
}

export function jsonError(error: unknown): Response {
  if (error instanceof AuthError) {
    return Response.json({ error: error.message }, { status: error.status });
  }
  const message = error instanceof Error ? error.message : 'Unexpected error';
  return Response.json({ error: message }, { status: 500 });
}

export function profileRole(profile: AuthedProfile): UserRole {
  return profile.role;
}
