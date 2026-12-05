import { boolean, check, pgEnum, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

/** App roles from framing-v2 / spec-v2: staff (facility ops) vs customer (players/organizers). */
export const userRoleEnum = pgEnum('user_role', ['staff', 'customer']);

/**
 * App profile linked to a Clerk user.
 * Authoritative role for authorization checks lives here (not only in Clerk metadata).
 */
export const profiles = pgTable('profiles', {
  id: uuid('id').defaultRandom().primaryKey(),
  clerkUserId: text('clerk_user_id').notNull().unique(),
  role: userRoleEnum('role').notNull().default('customer'),
  displayName: text('display_name'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

/** Physical courts at the single facility (spec-v2 §2.2). */
export const courts = pgTable('courts', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  /** Free-form location notes (map/Places wiring is a later stage). */
  locationNotes: text('location_notes'),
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
