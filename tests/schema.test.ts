import { describe, expect, it } from 'vitest';
import { profiles, userRoleEnum } from '../src/db/schema';

describe('profiles schema stub', () => {
  it('exposes staff and customer role enum values', () => {
    expect(userRoleEnum.enumValues).toEqual(['staff', 'customer']);
  });

  it('maps clerk_user_id and role columns for Clerk linkage', () => {
    expect(profiles.clerkUserId.name).toBe('clerk_user_id');
    expect(profiles.role.name).toBe('role');
  });
});
