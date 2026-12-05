import { boolean, check, integer, pgEnum, pgTable, text, timestamp, unique, uuid } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

/** App roles from framing-v2 / spec-v2: staff (facility ops) vs customer (players/organizers). */
export const userRoleEnum = pgEnum('user_role', ['staff', 'customer']);

/**
 * App profile linked to a Clerk user.
 * Authoritative role for authorization checks lives here (not only in Clerk metadata).
 * `rating` is the current 1–10 skill rating (spec-v1 scale); clients cannot write it directly.
 */
export const profiles = pgTable(
  'profiles',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    clerkUserId: text('clerk_user_id').notNull().unique(),
    role: userRoleEnum('role').notNull().default('customer'),
    displayName: text('display_name'),
    rating: integer('rating').notNull().default(5),
    /** E.164 phone for Twilio SMS opt-in notifications. */
    phoneE164: text('phone_e164'),
    smsOptIn: boolean('sms_opt_in').notNull().default(false),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [check('profiles_rating_range', sql`${table.rating} >= 1 AND ${table.rating} <= 10`)],
);

/** Physical courts at the single facility (spec-v2 §2.2). */
export const courts = pgTable('courts', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  /** Free-form location notes (address fragment, building, etc.). */
  locationNotes: text('location_notes'),
  /** Outdoor courts get weather advisories on the calendar (spec-v2 §2.4). */
  isOutdoor: boolean('is_outdoor').notNull().default(false),
  /** Google Place ID for Maps/Places embed and deep links. */
  placeId: text('place_id'),
  latitude: text('latitude'),
  longitude: text('longitude'),
  active: boolean('active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

/** Named groups that can hold calendar reservations. */
export const groups = pgTable('groups', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

/**
 * Individuals (customers / walk-ins) that can hold calendar reservations.
 * Optional link to a Clerk-backed profile for self-serve booking.
 */
export const individuals = pgTable('individuals', {
  id: uuid('id').defaultRandom().primaryKey(),
  displayName: text('display_name').notNull(),
  profileId: uuid('profile_id').references(() => profiles.id),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const reservationPartyTypeEnum = pgEnum('reservation_party_type', ['group', 'individual']);
export const reservationSessionTypeEnum = pgEnum('reservation_session_type', ['facility', 'pickup']);
export const reservationStatusEnum = pgEnum('reservation_status', ['active', 'cancelled']);

/**
 * Court reservations / bookings. Overlaps on the same court for active rows
 * are rejected in domain + API (spec-v2 criterion 6). Cancelled rows do not block.
 */
export const reservations = pgTable(
  'reservations',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    courtId: uuid('court_id')
      .notNull()
      .references(() => courts.id),
    partyType: reservationPartyTypeEnum('party_type').notNull(),
    groupId: uuid('group_id').references(() => groups.id),
    individualId: uuid('individual_id').references(() => individuals.id),
    startsAt: timestamp('starts_at', { withTimezone: true }).notNull(),
    endsAt: timestamp('ends_at', { withTimezone: true }).notNull(),
    sessionType: reservationSessionTypeEnum('session_type').notNull().default('facility'),
    status: reservationStatusEnum('status').notNull().default('active'),
    title: text('title'),
    createdByProfileId: uuid('created_by_profile_id').references(() => profiles.id),
    /** Google Calendar event id when synced (spec-v2 §2.4). */
    googleCalendarEventId: text('google_calendar_event_id'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    check(
      'reservations_party_consistency',
      sql`(
        (${table.partyType} = 'group' AND ${table.groupId} IS NOT NULL AND ${table.individualId} IS NULL)
        OR
        (${table.partyType} = 'individual' AND ${table.individualId} IS NOT NULL AND ${table.groupId} IS NULL)
      )`,
    ),
    check('reservations_valid_range', sql`${table.startsAt} < ${table.endsAt}`),
  ],
);

export const gameStatusEnum = pgEnum('game_status', ['pending', 'final']);
export const gameWinnerEnum = pgEnum('game_winner', ['team_a', 'team_b', 'draw']);
export const gameTeamEnum = pgEnum('game_team', ['team_a', 'team_b']);

/**
 * A recorded (or pending) pickup game tied to one pickup reservation.
 * Attendance / team_assignments are not modeled yet — box-score lines carry team sides.
 */
export const games = pgTable('games', {
  id: uuid('id').defaultRandom().primaryKey(),
  reservationId: uuid('reservation_id')
    .notNull()
    .references(() => reservations.id)
    .unique(),
  /** Copied from the reservation when the party is a group; null for individual pickups / facility-wide. */
  groupId: uuid('group_id').references(() => groups.id),
  status: gameStatusEnum('status').notNull().default('pending'),
  winner: gameWinnerEnum('winner'),
  recordedByProfileId: uuid('recorded_by_profile_id').references(() => profiles.id),
  playedAt: timestamp('played_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

/**
 * NBA-app-style post-game personal box score line (spec-v2 criterion 12).
 * Points required; rebounds/assists optional.
 */
export const playerGameStats = pgTable(
  'player_game_stats',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    gameId: uuid('game_id')
      .notNull()
      .references(() => games.id),
    profileId: uuid('profile_id')
      .notNull()
      .references(() => profiles.id),
    team: gameTeamEnum('team').notNull(),
    points: integer('points').notNull().default(0),
    rebounds: integer('rebounds'),
    assists: integer('assists'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    unique('player_game_stats_game_profile').on(table.gameId, table.profileId),
    check('player_game_stats_points_nonneg', sql`${table.points} >= 0`),
    check('player_game_stats_rebounds_nonneg', sql`${table.rebounds} IS NULL OR ${table.rebounds} >= 0`),
    check('player_game_stats_assists_nonneg', sql`${table.assists} IS NULL OR ${table.assists} >= 0`),
  ],
);

/** Append-only rating audit trail (spec-v2 criterion 10). */
export const ratingHistory = pgTable('rating_history', {
  id: uuid('id').defaultRandom().primaryKey(),
  profileId: uuid('profile_id')
    .notNull()
    .references(() => profiles.id),
  gameId: uuid('game_id')
    .notNull()
    .references(() => games.id),
  ratingBefore: integer('rating_before').notNull(),
  ratingAfter: integer('rating_after').notNull(),
  delta: integer('delta').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export type Profile = typeof profiles.$inferSelect;
export type NewProfile = typeof profiles.$inferInsert;
export type UserRole = (typeof userRoleEnum.enumValues)[number];

export type Court = typeof courts.$inferSelect;
export type NewCourt = typeof courts.$inferInsert;
export type Group = typeof groups.$inferSelect;
export type NewGroup = typeof groups.$inferInsert;
export type Individual = typeof individuals.$inferSelect;
export type NewIndividual = typeof individuals.$inferInsert;
export type Reservation = typeof reservations.$inferSelect;
export type NewReservation = typeof reservations.$inferInsert;
export type ReservationPartyType = (typeof reservationPartyTypeEnum.enumValues)[number];
export type ReservationSessionType = (typeof reservationSessionTypeEnum.enumValues)[number];
export type ReservationStatus = (typeof reservationStatusEnum.enumValues)[number];

export type Game = typeof games.$inferSelect;
export type NewGame = typeof games.$inferInsert;
export type PlayerGameStat = typeof playerGameStats.$inferSelect;
export type NewPlayerGameStat = typeof playerGameStats.$inferInsert;
export type RatingHistoryRow = typeof ratingHistory.$inferSelect;
export type GameStatus = (typeof gameStatusEnum.enumValues)[number];
export type GameWinner = (typeof gameWinnerEnum.enumValues)[number];
export type GameTeam = (typeof gameTeamEnum.enumValues)[number];
