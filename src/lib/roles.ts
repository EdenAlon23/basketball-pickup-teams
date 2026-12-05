import type { UserRole } from '@/db/schema';

export const APP_ROLES = ['staff', 'customer'] as const satisfies readonly UserRole[];

export function isAppRole(value: unknown): value is UserRole {
  return value === 'staff' || value === 'customer';
}

/** Default role for newly linked Clerk users until staff promotes them. */
export function defaultRoleForNewUser(): UserRole {
  return 'customer';
}

export function isStaffRole(role: UserRole): boolean {
  return role === 'staff';
}
