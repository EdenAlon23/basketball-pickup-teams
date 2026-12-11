# Spec v3 — Physical schema, role model, API routes and screens

Status: **draft** (spiral turn 2) — to be checked by the stage-10 reverse interview and Eden's stage-11 answers
before stages 12–15 build on it. Until then [`spec-v2.1.md`](spec-v2.1.md) stays the approved product spec.
Spiral turn: 2 (opened by this version)
Previous version: [`spec-v2.1.md`](spec-v2.1.md) (amends [`spec-v2.md`](spec-v2.md)); balance algorithm: [`spec-v1.md`](spec-v1.md).
Written: 2026-12-11, roadmap stage 8, against `main` at `0d517dc`.

Structure follows Chapter 6: goal and reason, success criteria, architectural guidance (§3 schema, §4 roles,
§5 routes, §6 screens), validation approach, known pitfalls, open questions.

This version adds **no new product behaviour**. It turns spec v2 §3.2–3.3 ("logical; physical schema in a later
spec") and decisions D1–D11 of spec v2.1 into the tables, constraints, routes and screens the next stages build.
Where the earlier specs are silent, the gap is an open question in §9 with the default this draft assumes;
each default is marked `(Q-n)` where it is used.

Every element is marked **exists** (on `main`, unchanged), **changes** (on `main`, must change) or **new**.

---

## 1. Goal and its reason
Give stages 12 (migrations), 13 (API routes) and 15 (screens) one reference that says exactly what to build, so
each run implements a spec instead of inventing one. The lesson of 2026-12-09 ("running ahead of the spec turns
assumptions into code") happened because the 2026-12-05 runs had no physical spec: they chose tables, guards and
team-side handling on their own, and one of those choices is a security gap (D1). This spec closes that gap before
the next tables land.

## 2. Success criteria (testable)
Numbered `3.x` so tests and PRs can cite them.

**Schema (stage 12)**
- 3.1 Every table in §3 exists with the listed columns, nullability, keys, foreign keys and checks, created only
  by SQL migrations under `drizzle/`, each migration one concern, additive (no re-creation of applied objects).
- 3.2 Two overlapping non-cancelled reservations on the same court cannot both be inserted, even concurrently:
  the second insert fails at the database with SQLSTATE `23P01` (exclusion violation). Touching intervals succeed. (D8)
- 3.3 `UPDATE` and `DELETE` on `rating_history` fail at the database. (spec v2.1 §2.3.10)
- 3.4 An attendance row, a team-assignment row and a box-score row each name exactly one participant: a profile
  **or** a guest, never both, never neither. (D7)
- 3.5 At most one live (non-voided) result per game exists, enforced by a partial unique index. (D6)
- 3.6 A migration test applies all migrations to an empty Postgres and checks 3.2–3.5 against the real database.

**Roles and access (stages 13, 15)**
- 3.7 Every route in §5 enforces exactly the permission matrix in §4.3; each cell has an authorization test
  (allowed → 2xx, denied → 401 or 403 with a typed code).
- 3.8 No route accepts `rating`, `role`, team membership of a recorded game, or `created_by_*` from the request body.

**Routes (stage 13)**
- 3.9 Every error response has the shape `{ "error": string, "code": ErrorCode }` with a code from §5.1.
- 3.10 `POST /api/games/[id]/result` reads team membership from the stored split; a body that names a participant
  outside the split, or omits one who played, is rejected with `400 PARTICIPANT_NOT_IN_SPLIT` /
  `400 BOX_SCORE_INCOMPLETE`. (D1)
- 3.11 Recording a result, voiding it and replacing a split are atomic: either every row of the operation is
  written or none is; two concurrent result requests for one game produce exactly one result (the other gets
  `409 RESULT_ALREADY_RECORDED`).
- 3.12 `GET /api/reservations?day=YYYY-MM-DD` interprets the day in `Asia/Jerusalem` (00:00–24:00 local, DST-aware),
  not UTC. (D9)

**Screens (stage 15)**
- 3.13 Each screen in §6 marked "live" reads and writes only through the §5 routes; no pickup data lives only in
  browser state after stage 15.
- 3.14 All screens meet spec v2 criterion 20 (375px, no horizontal scroll, tap targets ≥ 44px) and spec v2.1 §2.5.22
  (times in `Asia/Jerusalem`, 24-hour).

---

## 3. Physical schema (Neon Postgres, Drizzle)

### 3.0 Conventions
- Primary keys `uuid DEFAULT gen_random_uuid()`. Timestamps `timestamptz`, stored UTC; `created_at`/`updated_at`
  `NOT NULL DEFAULT now()` on mutable tables, `created_at` only on append-only tables.
- Foreign keys `ON DELETE NO ACTION` (the app never hard-deletes facility or game data; "Ask before deleting data"),
  except the child rows of a replaceable split, which `CASCADE` from `team_splits`.
- Enum types are Postgres enums declared in `src/db/schema.ts` and emitted by migrations.
- Participant rule (used by four tables): columns `profile_id uuid NULL` + `guest_id uuid NULL` with
  `CHECK (num_nonnulls(profile_id, guest_id) = 1)`. Why a pair of nullable FKs instead of one polymorphic id:
  real foreign keys keep referential integrity in the database; a polymorphic id cannot have one.
- **Migration hygiene:** `drizzle/meta` holds a snapshot only for `0001` while the journal lists `0000–0003`.
  Stage 12 first restores a current snapshot (generate against the merged schema, then check the generated SQL is
  empty) so `db:generate` stops re-emitting applied objects (lesson 2026-12-05). New migrations start at `0004`.

### 3.1 Existing tables

**`profiles`** — exists. One row per Clerk user.
| Column | Type | Null | Notes |
|---|---|---|---|
| id | uuid PK | no | |
| clerk_user_id | text UNIQUE | no | link to Clerk |
| role | `user_role` (`staff`,`customer`) | no | default `customer`; authoritative role (§4) |
| display_name | text | yes | copied from Clerk at first sign-in |
| rating | integer | no | default 5, `CHECK 1..10`; written only by result/void routes |
| phone_e164 | text | yes | Twilio opt-in target |
| sms_opt_in | boolean | no | default false |
| created_at, updated_at | timestamptz | no | |
Changes: none to columns. New index none (lookups are by `clerk_user_id`, already unique).

**`courts`** — exists. `id, name, location_notes, is_outdoor, place_id, latitude, longitude, active, created_at, updated_at`.
Changes: `latitude`/`longitude` are `text` today; **changes** to `double precision` with
`CHECK (latitude BETWEEN -90 AND 90)`, `CHECK (longitude BETWEEN -180 AND 180)`, both null or both set. Why: the
weather and maps integrations parse them as numbers on every call, and the route already rejects non-numbers, so
the column type should say so. Migration uses `USING latitude::double precision` (existing values are validated
numbers). (Q-8)

**`groups`** — exists. `id, name, created_at, updated_at`. No membership table (Q-2).

**`individuals`** — exists. `id, display_name, profile_id → profiles NULL, created_at, updated_at`.
Changes: add a **partial unique index** `individuals_profile_id_key ON individuals(profile_id) WHERE profile_id IS NOT NULL`.
Why: D4 ("a customer books only for their own linked individual") assumes one individual per profile;
`POST /api/reservations` creates one on demand, so two concurrent first bookings can create two.

**`reservations`** — exists. `id, court_id, party_type, group_id, individual_id, starts_at, ends_at, session_type
(facility|pickup), status (active|cancelled), title, created_by_profile_id, google_calendar_event_id, created_at, updated_at`;
checks `reservations_party_consistency`, `reservations_valid_range`.
Changes (D8, D9):
- `CREATE EXTENSION IF NOT EXISTS btree_gist;` then
  `ALTER TABLE reservations ADD CONSTRAINT reservations_no_overlap EXCLUDE USING gist
   (court_id WITH =, tstzrange(starts_at, ends_at, '[)') WITH &&) WHERE (status <> 'cancelled');`
  Half-open `[)` makes touching slots legal. The GiST index also serves "reservations on court X in range"
  queries, so no separate `(court_id, starts_at)` B-tree index is needed.
- Before the migration, a check query lists existing overlaps; if any exist the migration stops and the run asks
  Eden (it must not cancel or delete reservations on its own).
- The app-layer check (`src/domain/bookingConflict.ts`) stays: it produces the typed 409 body with the conflicting
  reservation; the constraint is the backstop for races. The route maps `23P01` to the same 409.

**`games`** — exists. `id, reservation_id UNIQUE → reservations, group_id → groups NULL, status (pending|final),
winner (team_a|team_b|draw) NULL, recorded_by_profile_id NULL, played_at NULL, created_at, updated_at`.
Changes (D6): `status` and `winner` stay as the **current state** read by existing views; the history of results
moves to the new `game_results` table. Add `CHECK ((status = 'final') = (winner IS NOT NULL))`.
Add index `games_group_status_idx ON games(group_id, status)` (leaderboard scope query).
"Void" is not a game status: a voided game returns to `pending` (spec v2.1 §2.3.10 "reopens the game").

**`player_game_stats`** — exists. `id, game_id, profile_id NOT NULL, team, points, rebounds, assists, created_at`;
unique `(game_id, profile_id)`; non-negative checks.
Changes (D6, D7):
- add `game_result_id uuid NOT NULL → game_results` (backfill: one `game_results` row per existing final game);
- `profile_id` becomes nullable, add `guest_id uuid NULL → guests`, participant check (§3.0);
- replace the unique `(game_id, profile_id)` with partial uniques
  `(game_result_id, profile_id) WHERE profile_id IS NOT NULL` and `(game_result_id, guest_id) WHERE guest_id IS NOT NULL`;
- add `updated_at` (staff may correct box-score typos, D6) and index `player_game_stats_profile_idx ON (profile_id)`
  for personal history.
- `team` is copied from the stored split at record time; it is never taken from the request (3.10).

**`rating_history`** — exists. `id, profile_id, game_id, rating_before, rating_after, delta, created_at`.
Changes (D5, D6):
- add `game_result_id uuid NOT NULL → game_results` (backfilled as above) and
  `kind rating_change_kind NOT NULL` (new enum `result`, `void`); backfill `kind = 'result'`;
- add `CHECK (rating_after - rating_before = delta)` and `CHECK (rating_after BETWEEN 1 AND 10)`;
- append-only trigger: `BEFORE UPDATE OR DELETE ... EXECUTE FUNCTION forbid_mutation()` raising
  `'rating_history is append-only'` (3.3). Why a trigger and not only app discipline: the course DoD 7 says clients
  cannot write ratings; the database is the last place that can make "never updated or deleted" true;
- index `rating_history_profile_created_idx ON (profile_id, created_at)` (personal history, leaderboard trend).
Guests never get rows here (D7).

### 3.2 New tables

**`guests`** — new (D7). A named non-member added to one pickup session.
| Column | Type | Null | Notes |
|---|---|---|---|
| id | uuid PK | no | |
| reservation_id | uuid → reservations | no | the pickup session; must have `session_type = 'pickup'` (checked in route) |
| display_name | text | no | `CHECK (length(trim(display_name)) BETWEEN 1 AND 60)` |
| added_by_profile_id | uuid → profiles | no | organizer or staff |
| created_at | timestamptz | no | |
Guests are scoped to one session (Q-4): a guest who comes back next week is added again. Rating is always the
default 5 and is not stored (D7). Linking to a profile is out of scope (spec v2.1).

**`session_attendance`** — new (D1, spec v2.1 §2.3.8).
| Column | Type | Null | Notes |
|---|---|---|---|
| id | uuid PK | no | |
| reservation_id | uuid → reservations | no | pickup session |
| profile_id / guest_id | uuid | one of | participant rule (§3.0) |
| status | `attendance_status` (`in`,`out`,`maybe`) | no | |
| checked_in_at | timestamptz | yes | set when status becomes `in`; cleared when it leaves `in` (Q-3) |
| updated_by_profile_id | uuid → profiles | no | who last changed it (self, organizer or staff) |
| created_at, updated_at | timestamptz | no | |
Constraints: participant check; partial uniques `(reservation_id, profile_id)` and `(reservation_id, guest_id)`;
`CHECK ((status = 'in') = (checked_in_at IS NOT NULL))`.
Index `session_attendance_in_order_idx ON (reservation_id, checked_in_at) WHERE status = 'in'` — the split reads
exactly this, in this order (spec v1 rule 1). Guests are added with status `in` by the organizer.

**`team_splits`** — new (D1, spec v2.1 §2.3.9). The stored output of spec v1 for one session.
| Column | Type | Null | Notes |
|---|---|---|---|
| id | uuid PK | no | |
| reservation_id | uuid → reservations UNIQUE | no | one current split per session |
| seed | integer | no | spec v1 tie-break seed used |
| rating_diff | integer | no | `CHECK (rating_diff >= 0)` |
| created_by_profile_id | uuid → profiles | no | organizer or staff |
| created_at | timestamptz | no | |
"Requesting a new split replaces the stored one until a result is recorded": the route deletes the old split
(cascading its assignments) and inserts the new one in one transaction; once the session's game has a live result
the route refuses with `409 SPLIT_LOCKED`. Deleting a split is allowed because it is not rating or result history.

**`team_assignments`** — new.
| Column | Type | Null | Notes |
|---|---|---|---|
| id | uuid PK | no | |
| split_id | uuid → team_splits ON DELETE CASCADE | no | |
| profile_id / guest_id | uuid | one of | participant rule |
| side | `team_side` (`team_a`,`team_b`,`waiting`) | no | |
| position | integer | no | order within the side (check-in order for `waiting`); `CHECK (position >= 0)` |
| rating_at_split | integer | no | `CHECK 1..10`; the rating the balance used (guests: 5) |
Constraints: participant check; partial uniques `(split_id, profile_id)`, `(split_id, guest_id)`; unique `(split_id, side, position)`.
Why `rating_at_split`: the split must stay explainable after ratings move.

**`game_results`** — new (D6). One row per recorded result; voids mark it, never delete it.
| Column | Type | Null | Notes |
|---|---|---|---|
| id | uuid PK | no | |
| game_id | uuid → games | no | |
| split_id | uuid → team_splits | no | the split this result was scored against |
| winner | `game_winner` | no | |
| recorded_by_profile_id | uuid → profiles | no | |
| recorded_at | timestamptz | no | default now() |
| voided_at | timestamptz | yes | set once by staff void |
| voided_by_profile_id | uuid → profiles | yes | |
Constraints: `CHECK ((voided_at IS NULL) = (voided_by_profile_id IS NULL))`; partial unique
`game_results_one_live_idx ON (game_id) WHERE voided_at IS NULL` (3.5). The `voided_at` update is the only update
ever made to this table.
Note: `team_splits` must not be replaced while a live result points at it (`409 SPLIT_LOCKED`), and after a void a
new split may be requested; the voided result keeps pointing at the split it used, so `split_id` FK uses
`ON DELETE NO ACTION` and replacing a split that a voided result references **archives** instead of deleting it
(Q-5).

### 3.3 What is deliberately not in the schema
- No payments, prices or invoices (framing v2 §4).
- No recurrence rules (spec v2.1: one-off sessions).
- No per-user calendar tokens (D10: one facility calendar, refresh token in env).
- No row-level security policies: the app reaches Neon with one server-side role through route handlers; clients
  never hold database credentials (spec v2 §2.1.3). Authorization lives in the routes (§4) plus the database
  constraints above. (Q-7)

### 3.4 Entity overview
```
profiles 1─* individuals*            (≤1 linked individual per profile)
courts   1─* reservations *─1 groups | individuals
reservations(pickup) 1─* guests
reservations(pickup) 1─* session_attendance  (participant = profile | guest)
reservations(pickup) 1─1 team_splits 1─* team_assignments (participant)
reservations(pickup) 1─1 games 1─* game_results (≤1 live)
game_results 1─* player_game_stats (participant)
game_results 1─* rating_history (profiles only; kind result|void)
```

---

## 4. Clerk role model

### 4.1 Where the role lives
- Identity: Clerk (session cookie, verified server-side by `auth()` in route handlers and server components).
- Role: **`profiles.role` in Neon is authoritative** (exists). Clerk `publicMetadata` is not read for authorization.
  Why: one source of truth that migrations and tests can see; a stale Clerk claim cannot grant staff.
- A profile is created on first authenticated request (`requireProfile`, exists) with role `customer`.

### 4.2 Granting staff
- **Exists:** staff is granted by SQL run by Eden against Neon (README). There is no route that changes a role,
  and this spec adds none: CLAUDE.md lists "changing auth or role rules" under *Ask before* (Q-1).
- Stage 12 adds `scripts/promote-staff.sql` (parameterised by `clerk_user_id`) so the step is reviewable, not typed
  ad hoc.

### 4.3 Permission matrix
Actors: **anon** (no session), **customer**, **organizer** (customer who created the pickup reservation, D3),
**staff**. "Self" = the caller's own profile/individual/attendance row.

| Action | anon | customer | organizer | staff |
|---|---|---|---|---|
| View marketing, sign-in, assistant FAQ | ✓ | ✓ | ✓ | ✓ |
| Send assistant escalation email | ✓ (Q-6) | ✓ | ✓ | ✓ |
| Read courts, groups, calendar, availability, weather | – | ✓ | ✓ | ✓ |
| Create/update courts, groups, individuals | – | – | – | ✓ |
| Create reservation | – | self individual only (D4) | = customer | any party |
| Cancel reservation | – | own (created) | own | any |
| Move/edit reservation times | – | – | – | – (not in this turn) |
| Mark attendance | – | self row (Q-2) | any row in own session | any |
| Add guest | – | – | own session | any |
| Request split | – | – | own session | any |
| Create game / record result | – | – | own session (D3) | any |
| Void result | – | – | – | ✓ (D6) |
| Correct box-score line | – | – | – | ✓ (D6, ratings untouched) |
| Read leaderboard, game box score, own history | – | ✓ | ✓ | ✓ |
| Read another player's history | – | ✓ (Q-9) | ✓ | ✓ |
| Update own phone / SMS opt-in | – | self | self | self |
| Send SMS for a reservation / sync to Google Calendar | – | own reservation | own | any |
| Change any `role` or `rating` directly | – | – | – | – (no route) |

---

## 5. API routes (Next.js Route Handlers on Vercel)

### 5.1 Conventions
- All routes under `app/api/`, JSON in/out, `runtime = 'nodejs'`.
- Errors: `{ error: string, code: ErrorCode }` (3.9). Today several routes return `{ error }` without `code`
  (**changes**). Codes: `UNAUTHENTICATED` (401), `FORBIDDEN` (403), `NOT_FOUND` (404), `INVALID_BODY` (400),
  `INVALID_TIME_RANGE` (400), `RESERVATION_CONFLICT` (409, body adds `conflict: { reservationId, startsAt, endsAt }`),
  `NOT_PICKUP_SESSION` (400), `SESSION_CANCELLED` (400), `PLAYER_COUNT_OUT_OF_RANGE` (400, from spec v1),
  `SPLIT_MISSING` (409), `SPLIT_LOCKED` (409), `RESULT_ALREADY_RECORDED` (409), `NO_LIVE_RESULT` (409),
  `PARTICIPANT_NOT_IN_SPLIT` (400), `BOX_SCORE_INCOMPLETE` (400), `INVALID_PHONE` (400), `NOT_CONFIGURED` (503).
- Validation on the server for every field (client validation is convenience only).
- Atomic operations (3.11): `POST split`, `POST result`, `POST void` run in **one interactive transaction** with
  `SELECT … FOR UPDATE` on the game/reservation row and the participants' `profiles` rows. The current client
  (`drizzle-orm/neon-http`) cannot hold an interactive transaction — `POST result` today does its writes one
  after another and a double-tap can apply ratings twice (**changes**). Stage 13 adds a second, transaction-capable client
  from the same package (`@neondatabase/serverless` `Pool` + `drizzle-orm/neon-serverless`) for these three routes
  only; no new dependency. Why not `db.batch`: the rating update depends on rows read inside the transaction.

### 5.2 Route table
Guards: **A** = signed in (`requireProfile`), **S** = staff (`requireStaffProfile`), **O** = organizer of the
session or staff, **P** = public.

| Method & path | Guard | Request | Success | State |
|---|---|---|---|---|
| GET `/api/me` | A | – | 200 profile (id, role, displayName, rating, smsOptIn) | exists |
| PATCH `/api/me` | A | `{ displayName?, phoneE164?, smsOptIn? }` | 200 profile | exists |
| GET `/api/me/history` | A | – | 200 games + box scores + rating deltas (void rows shown as reversals) | changes |
| GET `/api/courts` | A | – | 200 courts | exists |
| POST `/api/courts` · PUT `/api/courts` | S | court fields | 201 / 200 | exists (PUT should move to `/api/courts/[id]`, Q-10) |
| GET · POST `/api/groups` | A · S | `{ name }` | 200 / 201 | exists |
| GET · POST `/api/individuals` | A · S | `{ displayName, profileId? }` | 200 / 201 | exists |
| GET `/api/reservations?day&courtId` | A | – | 200 list; `day` in Asia/Jerusalem (3.12) | changes |
| POST `/api/reservations` | A (D4 rules) | `{ courtId, partyType, groupId?/individualId?, startsAt, endsAt, sessionType, title? }` | 201; 409 `RESERVATION_CONFLICT` | changes (typed code, `23P01` mapping) |
| DELETE `/api/reservations/[id]` | A (own) / S | – | 200 status `cancelled` (soft) | exists |
| GET `/api/availability?courtId&startsAt&endsAt` | A | – | 200 `{ free: boolean, busy: [{startsAt,endsAt}], weather? }` | **new** (spec v2 §2.2.7 has no route today; calendar derives it client-side) |
| POST `/api/reservations/[id]/calendar-sync` | A (own) / S | – | 200 eventId; 503 `NOT_CONFIGURED` | exists |
| POST `/api/reservations/[id]/sms` | A (own) / S | `{ kind, toPhone? }` | 200; 503 | exists |
| GET `/api/weather?courtId&startsAt&endsAt` | A | – | 200 advisory; 503 | exists |
| GET `/api/sessions/[reservationId]/attendance` | A | – | 200 `{ rows:[{participant, status, checkedInAt}], inCount }` | **new** (D1) |
| PUT `/api/sessions/[reservationId]/attendance` | A (self) / O (any) | `{ profileId? \| guestId?, status }` | 200 row | **new** |
| POST `/api/sessions/[reservationId]/guests` | O | `{ displayName }` | 201 guest + attendance `in` | **new** (D7) |
| POST `/api/sessions/[reservationId]/split` | O | `{ seed? }` | 201 `{ teamA, teamB, waiting, ratingDiff, seed }`; 400 `PLAYER_COUNT_OUT_OF_RANGE`; 409 `SPLIT_LOCKED` | **new** (D1; balance in route, D11) |
| GET `/api/sessions/[reservationId]/split` | A | – | 200 split or 404 | **new** |
| POST `/api/games` | O | `{ reservationId }` | 201 game | exists |
| GET `/api/games?reservationId` · GET `/api/games/[id]` | A | – | 200 | exists (adds live result + split) |
| POST `/api/games/[id]/result` | O | `{ winner, boxScores:[{profileId?\|guestId?, points, rebounds?, assists?}] }` — **no team field** | 201; 409 `SPLIT_MISSING` / `RESULT_ALREADY_RECORDED`; 400 `PARTICIPANT_NOT_IN_SPLIT` / `BOX_SCORE_INCOMPLETE` | changes (D1, 3.10, 3.11) |
| POST `/api/games/[id]/void` | S | `{ reason? }` | 200; 409 `NO_LIVE_RESULT` | **new** (D6) |
| PATCH `/api/games/[id]/box-scores/[lineId]` | S | `{ points?, rebounds?, assists? }` | 200; ratings untouched | **new** (D6) |
| GET `/api/leaderboard?groupId` | A | – | 200 ranked profiles (no guests) | changes (exclude voided results) |
| POST `/api/assistant/ask` | P | `{ question, contactEmail? }` | 200 FAQ answer or escalation sent | exists |

"Played" for `BOX_SCORE_INCOMPLETE` means every participant on `team_a` or `team_b` of the split; `waiting`
participants must not appear (Q-11).
Void (D6): within the transaction, set `voided_at`, append one `rating_history` row of `kind = 'void'` with
`delta = −(applied delta)` per result row (clamped values reverse exactly because the applied delta was stored),
set `profiles.rating` back, set `games.status = 'pending', winner = NULL`.
Box scores of a voided result stay in the table attached to that result and are hidden from views.

---

## 6. Screens (Next.js App Router, mobile-first)
"Demo" = renders built-in sample data or local state today; "live" = reads/writes §5 routes.

| Path | Role | Purpose / primary action | Data source | State on `main` → stage 15 target |
|---|---|---|---|---|
| `/` | all | Home: today's sessions, entry points | `/api/me`, `/api/reservations?day` | mixed → live |
| `/sign-in`, `/sign-up` | anon | Clerk components | Clerk | live |
| `/assistant` | all | FAQ + "ask more" email | `/api/assistant/ask` | live |
| `/calendar` | A | Day view per court; create/cancel booking; conflict message from 409 body | reservations, courts, weather, availability | live (day = UTC) → live, Jerusalem day |
| `/complex` | A | Court map / zoom, Places location | courts, Maps | demo + live mix → live |
| `/rentals` | A | Booking log, filters | reservations | demo fallback → live |
| `/pickup` | A | **Session flow:** pick session → attendance (in/out/maybe, live count) → organizer: add guest, split → teams + waiting → record result + box score | §5 session + game routes | **demo (browser state)** → live (D1) |
| `/games/[id]` | A | Box score (NBA-app style), staff: void / fix line | `/api/games/[id]` | live → live + staff actions |
| `/leaderboard` | A | Group / facility ranking | `/api/leaderboard` | live |
| `/stats` | A | Personal history: per-game line + rating delta | `/api/me/history` | live with demo fallback → live, shows voids as reversals |
| `/players` | A | Player list with ratings | leaderboard data | live with demo fallback → live |
| `/staff` | S | Courts, groups, individuals admin | staff routes | partly demo → live |

UX rules carried from spec v2/v2.1 and `docs/lessons-learned.md`: 375px first; ≥44px taps; desktop ≥1024px uses
the side rail (lesson 2026-12-05); staff screens redirect customers (server check, not only UI);
times via `src/lib/facilityTime.ts`; every mutation shows the server error `code` in plain words.

---

## 7. Validation approach (additions to spec v2 §4 and v2.1 §3)
- **Migration tests (stage 12):** run all migrations on a disposable Postgres (local `postgres` service in CI, no
  Neon secret needed), then: overlapping insert → `23P01`; touching insert → ok; cancelled overlap → ok;
  `UPDATE rating_history` → error; participant check rejects both/neither; second live `game_results` row → unique
  violation. Two connections inserting overlapping reservations concurrently → exactly one succeeds.
- **Route tests (stage 13):** one authorization test per non-empty cell of §4.3; D1 test (result naming a player
  outside the split → 400); concurrency test (two parallel result posts → one 201, one 409, one set of rating rows);
  void test (negated rows appended, leaderboard equals pre-game state — spec v2.1 §3); day-boundary test for 3.12
  in winter and summer.
- **Domain:** `balance.ts` unchanged (spec v1). Attendance ordering → balance input mapping is a pure function in
  `src/domain/` with unit tests (check-in order, guests at rating 5).
- **E2E (stage 19):** `/pickup` full loop at 375px against mocked routes.

## 8. Known pitfalls (additions)
- Writing the exclusion constraint without `btree_gist` (equality on `uuid` in a GiST index needs it).
- Using closed ranges `[]`: touching bookings would conflict, contradicting D8.
- Letting `db:generate` produce the next migration from the stale snapshot — it re-creates applied tables.
- Taking `team` from the result request "because the UI already has it" (re-opens D1).
- Computing new ratings from values read **before** the transaction (lost update when two games finish together).
- Deleting box scores or rating rows on void instead of marking and appending.
- Treating guests as profiles with fake Clerk ids — they would appear on the leaderboard (violates D7).

---

## 9. Open questions (defaults assumed by this draft; for the stage-10 reverse interview)
| # | Question | Default this draft assumes | Why it matters |
|---|---|---|---|
| Q-1 | Should staff be able to promote/demote other users in the app? | No; SQL script by Eden only | Auth rule change → "Ask before" |
| Q-2 | Who may mark attendance in a pickup session: any signed-in customer, or only members of the session's group? | Any signed-in customer (no group membership table) | Decides whether a `group_members` table exists |
| Q-3 | If a player goes `in` → `out` → `in`, do they keep their original place in the check-in order? | No: new timestamp, back of the queue | Decides who plays when >10 are in (spec v1 rule 1) |
| Q-4 | Are guests per session or reusable across sessions? | Per session | Guest table key |
| Q-5 | After a void, may the organizer request a new split, or must the new result use the same teams? | New split allowed; the voided result keeps its split archived | Whether `team_splits` needs an archived state |
| Q-6 | May anonymous visitors send the assistant escalation email? | Yes, with a contact email and a rate limit | Spam/abuse surface |
| Q-7 | Is route-level authorization enough, or do you want Postgres RLS as a second layer? | Route-level + constraints | RLS needs per-request DB role setup on Neon |
| Q-8 | Change court coordinates from text to numbers now? | Yes, in stage 12 | Data migration on an existing column |
| Q-9 | Can a customer see another player's personal history, or only their own + leaderboard? | Yes, all signed-in users | Privacy |
| Q-10 | Normalise `PUT /api/courts` to `PUT /api/courts/[id]`? | Yes, keep old path until screens move | Route churn |
| Q-11 | Must a box score include every player who played, or may it be partial (e.g. points only for scorers)? | Every player on team A/B gets a line (0 allowed) | `BOX_SCORE_INCOMPLETE` rule |

## Not in v3 (deferred)
- Recurring sessions, per-user Google Calendar sync, guest-to-profile linking (spec v2.1).
- Staff move/edit of reservation times (no route; cancel + rebook).
- Payments (framing v2).
