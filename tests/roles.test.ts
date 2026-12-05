import { describe, expect, it } from 'vitest';
import { defaultRoleForNewUser, isAppRole, isStaffRole } from '../src/lib/roles';

describe('roles', () => {
  it('accepts only staff and customer as app roles', () => {
    expect(isAppRole('staff')).toBe(true);
    expect(isAppRole('customer')).toBe(true);
    expect(isAppRole('admin')).toBe(false);
    expect(isAppRole(null)).toBe(false);
  });

  it('defaults new users to customer', () => {
    expect(defaultRoleForNewUser()).toBe('customer');
  });

  it('identifies staff for ops gates', () => {
    expect(isStaffRole('staff')).toBe(true);
    expect(isStaffRole('customer')).toBe(false);
  });
});
