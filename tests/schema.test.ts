import { describe, expect, it } from 'vitest';
import {
  courts,
  games,
  gameStatusEnum,
  gameTeamEnum,
  gameWinnerEnum,
  groups,
  individuals,
  playerGameStats,
  ratingHistory,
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
  it('defines courts with name, active flag, and integration location fields', () => {
    expect(courts.name.name).toBe('name');
    expect(courts.active.name).toBe('active');
    expect(courts.isOutdoor.name).toBe('is_outdoor');
    expect(courts.placeId.name).toBe('place_id');
    expect(courts.latitude.name).toBe('latitude');
    expect(courts.longitude.name).toBe('longitude');
  });

  it('defines groups and individuals party tables', () => {
    expect(groups.name.name).toBe('name');
    expect(individuals.displayName.name).toBe('display_name');
    expect(individuals.profileId.name).toBe('profile_id');
  });

  it('defines reservations with court, party, range, status, and calendar sync columns', () => {
    expect(reservations.courtId.name).toBe('court_id');
    expect(reservations.partyType.name).toBe('party_type');
    expect(reservations.startsAt.name).toBe('starts_at');
    expect(reservations.endsAt.name).toBe('ends_at');
    expect(reservations.status.name).toBe('status');
    expect(reservations.googleCalendarEventId.name).toBe('google_calendar_event_id');
    expect(reservationPartyTypeEnum.enumValues).toEqual(['group', 'individual']);
    expect(reservationSessionTypeEnum.enumValues).toEqual(['facility', 'pickup']);
    expect(reservationStatusEnum.enumValues).toEqual(['active', 'cancelled']);
  });
});

describe('integrations schema hooks', () => {
  it('stores SMS opt-in fields on profiles', () => {
    expect(profiles.phoneE164.name).toBe('phone_e164');
    expect(profiles.smsOptIn.name).toBe('sms_opt_in');
  });
});

describe('games stats schema', () => {
  it('stores current rating on profiles (1–10 scale)', () => {
    expect(profiles.rating.name).toBe('rating');
  });

  it('defines games linked to a pickup reservation', () => {
    expect(games.reservationId.name).toBe('reservation_id');
    expect(games.groupId.name).toBe('group_id');
    expect(games.status.name).toBe('status');
    expect(gameStatusEnum.enumValues).toEqual(['pending', 'final']);
    expect(gameWinnerEnum.enumValues).toEqual(['team_a', 'team_b', 'draw']);
  });

  it('defines per-player box scores and append-only rating history', () => {
    expect(playerGameStats.gameId.name).toBe('game_id');
    expect(playerGameStats.profileId.name).toBe('profile_id');
    expect(playerGameStats.points.name).toBe('points');
    expect(playerGameStats.rebounds.name).toBe('rebounds');
    expect(playerGameStats.assists.name).toBe('assists');
    expect(gameTeamEnum.enumValues).toEqual(['team_a', 'team_b']);
    expect(ratingHistory.ratingBefore.name).toBe('rating_before');
    expect(ratingHistory.ratingAfter.name).toBe('rating_after');
    expect(ratingHistory.delta.name).toBe('delta');
  });
});
