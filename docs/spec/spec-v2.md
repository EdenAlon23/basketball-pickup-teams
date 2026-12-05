# Spec v2 — Hybrid facility + pickup product

Status: draft (product pivot; reverse interview before large implementation)
Spiral turn: 1 (reframed)
Previous version: [`spec-v1.md`](spec-v1.md) (balanced-split domain core — still in force for team balance)

Structure follows Chapter 6: goal and reason, success criteria, architectural guidance, validation approach, known pitfalls.

## 1. Goal and its reason
Deliver one mobile-first web product that:

1. Lets **facility staff** manage courts, groups, individuals, and a calendar with availability and conflict detection.
2. Lets **customers** join pickup sessions on that calendar, mark attendance, get **balanced teams**, see a **leaderboard**, and keep **NBA-app-style per-game personal stats**.
3. Uses **Neon Postgres**, **Clerk** auth (staff vs customer), and **Vercel** for the site and API routes, plus the locked external integrations (calendar, weather, maps, SMS, email) and an **in-app FAQ assistant** that can email `edenalon05@gmail.com`.

Reason: framing v1 covered only pickup chat pain; Eden’s locked product is hybrid facility ops as the system of record with pickup as a companion loop. Spec v1 remains the algorithm for fair teams; this spec defines the product around it.

## 2. Success criteria (testable)

### 2.1 Roles and access
1. Unauthenticated users can view marketing/sign-in only.
2. Clerk session required for app routes; `staff` can access facility ops; `customer` cannot mutate courts or other users’ reservations outside allowed self-serve flows.
3. Server routes that change ratings, results, or court assignments verify role and ownership; direct table writes from the client for those fields are impossible (no broad client DB credentials).

### 2.2 Facility ops
4. Staff CRUD for courts (name, location metadata, active flag).
5. Staff CRUD for groups and individuals (parties that appear on the calendar).
6. Calendar lists reservations/sessions per court and day; overlapping active reservations on the same court are rejected or returned as a typed conflict (no silent double-book).
7. Availability query: given court + time range, returns free/busy; may attach a weather advisory when the weather integration is configured.

### 2.3 Pickup loop
8. A pickup session is a calendar session type with attendance (in / out / maybe) and a live count for the organizer.
9. Split uses the spec v1 domain module on checked-in players (6–15); output teams + waiting list persisted server-side.
10. Recording a result updates ratings with a zero-sum rule; history is append-only for auditability.
11. Leaderboard lists players by rating for the group (and optionally facility-wide when scoped).
12. Per-game personal stats: for each player who played, store at least `points`; `rebounds` and `assists` when provided; show them on a personal game detail view (box-score style, not live play-by-play).

### 2.4 Integrations and assistant
13. Google Calendar: create/update/delete or export of facility-relevant events for connected accounts (staff and/or customer as configured).
14. Weather: forecast or current conditions used as advisory on calendar/availability UI.
15. Google Maps/Places: facility or court place/location displayed (map or place details).
16. Twilio SMS: at least one opt-in notification path (e.g. session reminder or conflict notice).
17. Resend or SendGrid: transactional email (e.g. magic-adjacent notifications Clerk does not cover, assistant escalation, reminders).
18. Assistant: FAQ answers from a curated list; “ask more” sends email to `edenalon05@gmail.com` with the question and user contact.

### 2.5 Course and quality bar
19. Schema evolves only through versioned SQL migrations against Neon.
20. Primary UX usable at 375px; tap targets ≥ 44px.
21. CI green on typecheck, lint, unit tests before merge; E2E and further gates per roadmap.

## 3. Architectural guidance

### 3.1 Stack
- **Frontend + API:** Vercel-hosted app with server routes for privileged writes (target: Next.js App Router; current Vite scaffold migrates in a dedicated stage).
- **DB:** Neon Postgres. Migrations as SQL files in-repo (e.g. `drizzle/` or `prisma/migrations/` — pick one ORM in the DB stage and stick to it).
- **ORM assumption for planning:** prefer **Drizzle** (SQL-shaped, light); Prisma is acceptable if Eden chooses it before the first migration lands.
- **Auth:** Clerk; map Clerk user id to app profile; roles `staff` | `customer` (custom claim or `publicMetadata` / DB profile — decide in auth stage, document in ADR).
- **Domain:** keep pure functions in `src/domain/` (balance from spec v1; rating updates; conflict checks). No I/O in domain.
- **Render Pro:** not required for MVP; optional later for background workers only.

### 3.2 Suggested data areas (logical; physical schema in a later spec/migration stage)
- `profiles` (clerk_user_id, role, display name, …)
- `courts`, `groups`, `individuals` (or a unified `parties` model — choose in schema stage)
- `reservations` / `sessions` (court_id, party, start/end, type: facility | pickup, status)
- `attendance`, `team_assignments`, `games`, `rating_history`
- `player_game_stats` (game_id, player_id, points, rebounds, assists, …)
- Integration linkage tables as needed (calendar event ids, SMS opt-in)

### 3.3 API surface (illustrative; refine in API doc stage)
Staff: courts, parties, calendar mutations, conflict resolution tools, notifications.
Customer/organizer: join session, attendance, request split, record result + box scores (authorization rules apply).
Shared reads: availability, leaderboard, personal history, FAQ assistant.

### 3.4 Integrations
All third-party keys in environment variables / Vercel project settings; never in git.
CI uses mocks; live smoke documented for Eden when secrets exist.

## 4. Validation approach
- Specs before code; tests from criteria above, not from implementation.
- Domain: reuse and extend spec v1 property tests for balance; unit tests for conflict detection and zero-sum ratings.
- API: authorization tests per role; conflict and rating paths without relying on UI.
- E2E (Playwright, 375px): staff calendar happy path; customer pickup attendance → teams → result → stats → leaderboard; assistant FAQ + email handoff (mocked).
- Integration tests with mocked Google/Twilio/weather/email SDKs.
- Coverage threshold for `src/domain` (≥ 90%) when that CI stage lands.

## 5. Known pitfalls
- Treating framing v1 “out of scope” (court booking, live stats) as still true — **v2 framing locks hybrid ops and post-game box scores in**.
- Letting the client hold a DB role that can UPDATE ratings or overwrite reservations.
- Silent calendar overlaps (must be typed conflicts).
- Building Stripe “while we’re here” — payments stay out.
- Implementing Render Pro early and splitting the API without need — keeps two deploys and complicates the course demo.
- Weakening property tests when balance edge cases fail.
- FAQ bot inventing facility policies; answers must come from curated content, with email escalation for the rest.
- Migrating Vite → Next without a dedicated stage: do not half-migrate in drive-by PRs.

## Not in v2 (deferred)
- Exact SQL DDL (migration stage)
- Visual design tokens (`docs/design.md` stage)
- Final choice Resend vs SendGrid (email stage; default assumption Resend)
- Live weather provider brand (Open-Meteo vs Google Weather vs other — pick in integration stage; must be an external HTTP API)
- PWA offline pack (later roadmap stage)

## Assumptions (agent — confirm or correct in reverse interview)
1. “Court booking” means **reservation/availability**, not paid rental.
2. Personal stats are **post-game box scores**, not live entry during play.
3. Next.js on Vercel is the target app framework; Vite scaffold is transitional.
4. Drizzle is the default ORM unless Eden picks Prisma before migrations.
5. One facility (single venue) is enough for the course MVP.
6. Staff vs customer is sufficient; no separate “organizer” role (organizer is a customer with group privileges).
7. Assistant email uses the transactional mailer; destination fixed to `edenalon05@gmail.com`.
8. Spec v1 numeric rating 1–10 remains until an Elo/spec-v1.1 stage changes it.
