import type { Profile, UserRole } from '@/db/schema';

export type { Profile, UserRole };

/** Public shape used by UI / API responses (no internal timestamps required). */
export type ProfileSummary = {
  id: Profile['id'];
  clerkUserId: Profile['clerkUserId'];
  role: UserRole;
  displayName: Profile['displayName'];
};
