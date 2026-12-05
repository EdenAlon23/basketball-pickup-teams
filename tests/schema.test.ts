import { describe, expect, it } from 'vitest';
import {
  courts,
  groups,
  individuals,
  reservations,
  reservationPartyTypeEnum,
  reservationSessionTypeEnum,
  reservationStatusEnum,
  profiles,
  userRoleEnum,
} from '../src/db/schema';

describe('profiles schema stub', () => {
  it('exposes staff and customer role enum values', () => {
    expect(userRoleEnum.enumValues).toEqual(['staff', 'customer']);
  });

  it('maps clerk_user_id and role columns for Clerk linkage', () => {
    expect(profiles.clerkUserId.name).toBe('clerk_user_id');
    expect(profiles.role.name).toBe('role');
  });
});

describe('facility calendar schema', () => {
  it('defines courts with name and active flag', () => {
    expect(courts.name.name).toBe('name');
    expect(courts.active.name).toBe('active');
  });

  it('defines groups and individuals party tables', () => {
    expect(groups.name.name).toBe('name');
    expect(individuals.displayName.name).toBe('display_name');
    expect(individuals.profileId.name).toBe('profile_id');
  });

  it('defines reservations with court, party, range, and status columns', () => {
    expect(reservations.courtId.name).toBe('court_id');
    expect(reservations.partyType.name).toBe('party_type');
    expect(reservations.startsAt.name).toBe('starts_at');
    expect(reservations.endsAt.name).toBe('ends_at');
    expect(reservations.status.name).toBe('status');
    expect(reservationPartyTypeEnum.enumValues).toEqual(['group', 'individual']);
    expect(reservationSessionTypeEnum.enumValues).toEqual(['facility', 'pickup']);
    expect(reservationStatusEnum.enumValues).toEqual(['active', 'cancelled']);
  });
});
