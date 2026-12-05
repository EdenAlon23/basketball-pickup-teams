import { pgEnum, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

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

export type Profile = typeof profiles.$inferSelect;
export type NewProfile = typeof profiles.$inferInsert;
export type UserRole = (typeof userRoleEnum.enumValues)[number];
