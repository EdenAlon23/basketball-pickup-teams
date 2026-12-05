# Framing v2 — Hybrid facility ops + pickup teams

Status: current framing (supersedes [`docs/framing.md`](framing.md) / framing v1)
Spiral turn: 1 (product pivot before domain implementation)
Previous version: framing v1 (pickup-only)

Framing document in the four parts of Chapter 6: problem statement, stakeholders, definition of done, out of scope.

## 1. Problem statement
Amateur basketball happens in two overlapping worlds that today’s tools leave disconnected:

- **Facility side.** Courts are scheduled by staff for groups and individuals. Availability is tracked in
  spreadsheets, WhatsApp, or a paper calendar. Double-bookings, weather call-offs, and “who has which court
  at 19:00?” waste time and lose trust.
- **Pickup side.** Recurring pickup groups still collect “I’m in” in chat, pick unfair teams by hand, and
  forget results. There is no shared leaderboard and no personal box score like players see in an NBA app.

The situation to change: a basketball facility and its pickup community have no single place that (1) runs
court and group scheduling with clear availability and conflict detection, and (2) turns each pickup game into
balanced teams plus lasting ratings, leaderboard, and per-game personal stats.

This product is **hybrid by design**: facility operations are the core system of record; pickup teams,
leaderboard, and NBA-app-style personal stats are a first-class companion loop on top of that calendar.

## 2. Stakeholders
| Stakeholder | Interest |
|---|---|
| Facility staff (primary ops user) | Courts, groups, individuals, calendar; see availability and conflicts; notify people |
| Organizer / group lead | Books or claims slots; knows who is coming; gets fair teams fast |
| Regular players (customers) | Join groups/sessions; fair games; leaderboard; personal per-game stats |
| Occasional / new players | Join easily; placed fairly without a long history |
| Facility owner / manager | One operational picture of courts and usage (no payments in this version) |
| Course lecturer | Grades process trail: framing, specs, gates, review, history; expects DB + external APIs + working site |
| Platform providers (Vercel, Neon, Clerk, Google, Twilio, email) | Hosting, data, auth, and integrations bound by free/student tiers unless Eden opts into paid |

## 3. Definition of done (testable)
Each item names how it is checked.

1. **Auth and roles.** Staff and customer accounts sign in through Clerk; staff-only ops screens reject customers. → E2E + API authorization tests.
2. **Courts and parties.** Staff can manage courts, groups, and individuals that book or play on those courts. → E2E / integration tests.
3. **Calendar and conflicts.** The calendar shows court usage; creating or moving a reservation that overlaps the same court is rejected or flagged as a conflict. → unit + integration tests.
4. **Availability.** Staff and customers can see when a court is free for a given window (including weather-aware advisory when configured). → integration test with mocked weather API.
5. **Pickup attendance.** For a pickup session, players mark in / out / maybe; the organizer sees a live count. → E2E test.
6. **Balanced split.** Checked-in players (6–15) split into two teams of up to 5 plus waiting list with minimum rating difference. → unit + property tests (spec v1 domain core remains).
7. **Results and ratings.** Recording a game result updates ratings server-side (zero-sum); clients cannot write ratings directly. → API + DB permission tests.
8. **Leaderboard.** Group and/or facility leaderboard reflects updated ratings. → integration test.
9. **Personal stats.** After a game, each player has an NBA-app-style personal box score for that game (at least points; rebounds and assists when entered) visible in their history. → E2E / integration test.
10. **Integrations.** At least these external services are wired in a working path: Google Calendar (sync or export of relevant events), weather (advisory on calendar/availability), Google Maps/Places (facility or court location), Twilio SMS (opt-in reminder or notification), and Resend or SendGrid email (transactional mail). → integration tests with mocks + one documented live smoke path per service where keys exist.
11. **Assistant bot.** In-app FAQ answers common questions; user can send a further question by email to `edenalon05@gmail.com`. → E2E test of FAQ + email handoff (mocked mailer in CI).
12. **Mobile.** Primary flows work at 375px, no horizontal scroll, tap targets ≥ 44px. → Playwright at 375px.
13. **Course bar.** Deployed website on Vercel, Postgres on Neon with migration-driven schema, and real external API usage as above. → live URL in README + migration history in repo.
14. **Gates.** No change reaches `main` without green CI (typecheck, lint, unit; later E2E, coverage, dependency and secret scanning per roadmap). → branch protection + CI.

## 4. Out of scope
- Payments, Stripe, invoicing, or paid court rental checkout (reservations/availability only)
- Native iOS/Android apps (mobile web / installable PWA is enough)
- Replacing WhatsApp as the social chat (the app shares links; no full in-app chat)
- Live play-by-play during the game (personal stats are a post-game box score, not a live ticker)
- NBA or other league data feeds as a product dependency (UI may *feel* like an NBA stats app; data is ours)
- Render Pro as a required runtime for the course MVP (optional later for separate workers/API if needed)
- Sports other than basketball in the first ship (schema may allow them later)
- Multi-facility franchises / marketplace across unrelated venues in v2 framing

## 5. Locked stack (product frame)
Documented here so framing and CLAUDE.md stay aligned; details live in specs.

| Layer | Choice | Why |
|---|---|---|
| Site + API | Vercel (App Router / Route Handlers or equivalent) | One deploy for UI and server writes; course-friendly |
| Database | Neon Postgres, schema only via SQL migrations; Drizzle or Prisma | Reviewable history; serverless Postgres |
| Auth | Clerk with staff vs customer roles | Dedicated user management; role gates for ops vs players |
| Optional later | Render Pro | Only if a separate long-running worker/API is justified |
| Integrations | Google Calendar, weather, Maps/Places, Twilio SMS, Resend or SendGrid | Course external APIs; no payments |
| Assistant | FAQ + email escalation to `edenalon05@gmail.com` | Low-cost support without a full helpdesk |

## 6. Relationship to framing v1 and spec v1
- Framing v1 (pickup-only, Supabase/Netlify) is **historical**. Its problem of unfair pickup games remains inside the hybrid product.
- Spec v1 (balanced split domain) remains the **pure domain core** for team balance; it is not discarded.
- Spec v2 describes the hybrid product surface, data, auth, APIs, and screens built on this framing.
