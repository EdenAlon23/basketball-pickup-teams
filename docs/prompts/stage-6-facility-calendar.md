# Stage 6 prompt: facility calendar core

Filled-in copy for the hybrid MVP facility-core slice, run 2026-12-05.

```
Implement facility calendar core for basketball-pickup-teams (Hybrid MVP).

Plan: /cursor/stores/self/plans/hybrid-mvp.plan.md
Prefs: /cursor/stores/self/preferences.md
Specs: docs/framing-v2.md, docs/spec/spec-v2.md
Main now has Next.js + Neon/Drizzle + Clerk (PR #5) and balance domain (PR #4).

Branch `stage-6-facility-calendar`. Conventional Commits. Open PR; do not merge
(coordinator will merge when CI green per Eden preference).

Build a vertical slice:
- Drizzle/SQL migrations: courts, groups, individuals/customers, bookings/reservations
  with conflict rules (no overlapping booking on same court)
- API routes (Next.js) enforcing Clerk roles (staff vs customer)
- Minimal mobile-first UI: calendar/list of bookings + create booking
- Tests for conflict rules (prefer domain-pure where possible)
- Prompt docs/prompts/, agent-log entry
- No Stripe; no need to finish weather/Maps/Twilio/assistant in this PR

List assumptions in PR. Report PR URL.
```

## Plan returned (agent, before code)
1. Pure conflict domain first (`src/domain/bookingConflict.ts`) with Vitest + fast-check; half-open `[start,end)` overlaps; cancelled ignored.
2. Role gates as pure helpers (`src/lib/reservationAccess.ts`): staff mutates courts/parties; customers self-serve own individual bookings.
3. Drizzle schema + `drizzle/0001_facility_calendar.sql`: courts, groups, individuals, reservations (+ party/session/status enums, check constraints).
4. Next route handlers under `app/api/` with Clerk session → Neon profile upsert; conflict check before insert → 409.
5. `/calendar` day-list UI + create form; staff setup for courts/groups; link from home when signed in.
6. Docs: this prompt + `docs/agent-log.md`. No Stripe / weather / Maps / Twilio / assistant.

## Assumptions the agent could not verify
- Separate `groups` and `individuals` tables (not a unified parties model).
- Overlap uses half-open UTC intervals; back-to-back slots are allowed.
- No Postgres `EXCLUDE`/GiST yet — conflicts enforced in domain + API.
- Calendar UI is a UTC day list, not a month grid.
- Customers book only as their linked individual; staff may book groups or self.
- Session type `pickup` is stored but pickup attendance/split wiring is deferred.
- Day filter and create form use UTC (facility timezone deferred).
