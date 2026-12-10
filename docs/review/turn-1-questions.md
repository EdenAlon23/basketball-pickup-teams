# Turn 1 — reverse interview on spec v2

Spiral turn: 1 · Draft under review: [`spec-v2.md`](../spec/spec-v2.md) (with [`framing-v2.md`](../framing-v2.md))
Prompt: [`reverse-interview.md`](../prompts/reverse-interview.md) · Task: [`stage-4b.md`](../prompts/stage-4b.md)
Asked by: scheduled agent run, 2026-12-09 · Answered by: **Eden**, 2026-12-10 — "Accept the default" for all ten (roadmap stage 5)

**How to answer:** edit this file on GitHub, write under each `Answer:` line, commit. A short answer is fine
("Accept the default" counts). The next agent stage (6) turns these answers into `docs/spec/spec-v2.1.md`
and then changes code that disagrees with them.

Ordered by consequence: the first questions change tables and authorization rules, which are expensive to
reverse once the stage-12 migrations land; the last ones change defaults that are cheap to revise.
Several runs on 2026-12-05 already built on a guess; where that is the case the code is named, so your answer
can be checked against it.

---

### 1. Is attendance and the team split stored on the server, per pickup session?
Spec §2.3 criteria 8–9 say attendance has "a live count for the organizer" and the split is "persisted
server-side", but the spec defines no data for either, and does not say who may mark attendance for whom.
- **Why it matters:** DoD 5 (attendance E2E) and DoD 6/7 (results must come from a stored split, or a client could
  submit any teams it likes and move ratings). It decides two tables and their write rules.
- **Already built on a guess:** attendance and the split exist only in browser state
  (`src/components/stitch/PickupGameView.tsx`); `src/db/schema.ts` says "Attendance / team_assignments are not
  modeled yet"; `POST /api/games/[id]/result` accepts team sides from the request body.
- **Default if not asked:** one `attendance` row per (reservation, profile) with status in/out/maybe and a check-in
  timestamp (check-in order feeds spec v1 rule 1); each player edits only their own row; organizer and staff may
  edit anyone's; the split is computed by a server route from `in` rows and stored in `team_assignments`;
  the result route only accepts players from that stored split.

Answer: Accept the default. (Eden, 2026-12-10, given to the agent in the scheduled-run session and recorded here by it.)

### 2. Is a rating one number per player, or one per group?
Spec §2.3 criterion 11: "leaderboard … for the group (and optionally facility-wide)". A player in two groups
either carries one rating everywhere, or a separate rating in each group.
- **Why it matters:** decides whether `rating_history` is keyed by profile or by (profile, group), and whether
  the facility leaderboard is a true ranking or a merge of incompatible scales.
- **Already built on a guess:** one rating per profile, facility-wide (`src/domain/rating.ts`,
  `rating_history` in `src/db/schema.ts`).
- **Default if not asked:** keep one global rating per player; the group leaderboard is the global rating filtered
  to that group's members.

Answer: Accept the default. (Eden, 2026-12-10, given to the agent in the scheduled-run session and recorded here by it.)

### 3. Who is the organizer of a pickup session, and what may only the organizer do?
Spec assumption 6 says the organizer is "a customer with group privileges", but groups have no owner or
member list, so "group privileges" has nothing to attach to.
- **Why it matters:** criteria 8–10 (live count, request split, record result) are all organizer actions;
  DoD 1 requires those authorization rules to be tested.
- **Already built on a guess:** the organizer is whoever created the reservation (`src/lib/gameAccess.ts`,
  `canCancelReservation` in `src/lib/reservationAccess.ts`).
- **Default if not asked:** keep "creator of the pickup reservation = organizer", single organizer, staff can do
  everything an organizer can; no group membership table in this turn.

Answer: Accept the default. (Eden, 2026-12-10, given to the agent in the scheduled-run session and recorded here by it.)

### 4. What may a customer book or change on the calendar without staff?
Criterion 2 allows customers "allowed self-serve flows" but never lists them.
- **Why it matters:** sets the customer write surface on reservations — the main place a customer could
  double-book or take a court from someone else (DoD 1, 3).
- **Already built on a guess:** a customer may create a reservation only for their own linked individual,
  and cancel only reservations they created; no editing or moving (`src/lib/reservationAccess.ts`).
- **Default if not asked:** keep that; customers may also create a **pickup** session for a group only if staff
  allows it later (not in this turn).

Answer: Accept the default. (Eden, 2026-12-10, given to the agent in the scheduled-run session and recorded here by it.)

### 5. Rating rule: starting value, step size, and the 1–10 clamp
Criterion 10 says "zero-sum", spec v1 says ratings are integers 1–10, and neither gives a start value or how much a
win moves a rating. At the edges (a 10 who wins, a 1 who loses) the clamp makes the update not zero-sum.
- **Why it matters:** DoD 7 tests "zero-sum"; with the clamp that test can only be written for players away
  from the edges, so the criterion as written cannot be fully met.
- **Already built on a guess:** start 5, ±1 per game, draw 0, clamp to 1–10, history stores the *applied* delta
  (`src/domain/rating.ts`; lesson "Integer ratings + clamps break exact zero-sum").
- **Default if not asked:** keep it and reword the criterion to "zero-sum except where a clamp applies; the
  applied deltas are recorded". The alternative is decimal Elo-style ratings, which spec v1 pitfalls already
  anticipate.

Answer: Accept the default. (Eden, 2026-12-10, given to the agent in the scheduled-run session and recorded here by it.)

### 6. Can a result or a box score be corrected after it is recorded?
Criterion 10 makes rating history append-only but says nothing about fixing a wrong winner or a typo in points.
- **Why it matters:** with no correction path, a single mis-tap permanently skews ratings and the leaderboard
  (DoD 7, 8, 9).
- **Already built on a guess:** once a game is `final`, a second result is rejected with 409
  (`app/api/games/[id]/result/route.ts`); there is no undo.
- **Default if not asked:** staff only may void a final game, which appends reversing rows to `rating_history`
  (history stays append-only) and lets the result be recorded again; box-score typos are editable by staff
  without touching ratings.

Answer: Accept the default. (Eden, 2026-12-10, given to the agent in the scheduled-run session and recorded here by it.)

### 7. Can occasional players without an account be checked in?
Framing lists "occasional / new players — join easily", but every player in a split and a box score must be
a `profiles` row, which requires a Clerk sign-up.
- **Why it matters:** a pickup game with one guest either cannot be split, or the guest is silently left out —
  both break DoD 6 in real use.
- **Already built on a guess:** no guests; `record-result` rejects unknown profile ids.
- **Default if not asked:** the organizer may add a named guest with the default rating; guests get no
  leaderboard row and no rating history until they sign up and the record is linked.

Answer: Accept the default. (Eden, 2026-12-10, given to the agent in the scheduled-run session and recorded here by it.)

### 8. What exactly is a calendar conflict?
Criterion 6 says overlaps are "rejected **or** returned as a typed conflict" — two different behaviours.
It is also silent on touching slots (19:00–20:00 and 20:00–21:00), a buffer between bookings, and staff override.
- **Why it matters:** DoD 3 cannot be tested until one behaviour is chosen.
- **Already built on a guess:** half-open intervals (touching slots are fine), no buffer, cancelled bookings
  free the slot, overlap rejected with 409, no override, checked in the app layer rather than by a Postgres
  exclusion constraint (`src/domain/bookingConflict.ts`; agent-log stage 6).
- **Default if not asked:** keep all of that, and add the database exclusion constraint in the stage-12
  migration so two simultaneous requests cannot both succeed.

Answer: Accept the default. (Eden, 2026-12-10, given to the agent in the scheduled-run session and recorded here by it.)

### 9. Are pickup sessions one-off, or recurring (e.g. every Tuesday 20:00)? And which time zone?
"Recurring pickup groups" is the core of framing v1 and v2, but the spec has only single reservations and
never names a time zone.
- **Why it matters:** recurrence changes the reservation model (series + occurrences) and conflict checking for
  future weeks; without a time zone, the daylight-saving switch moves a "20:00" game by an hour.
- **Already built on a guess:** single occurrences only; timestamps stored `with time zone`, but displayed
  inconsistently: `src/components/BookingCalendar.tsx` formats with `timeZone: 'UTC'` (a 20:00 Israel booking
  shows as 18:00 in winter), while the game, leaderboard and rental views use the browser's zone.
- **Default if not asked:** one-off sessions this turn (staff or organizer re-creates each week); store UTC,
  display in `Asia/Jerusalem`; recurrence deferred to spec v4 after real use (roadmap stage 21).

Answer: Accept the default. (Eden, 2026-12-10, given to the agent in the scheduled-run session and recorded here by it.)

### 10. Integrations: whose Google Calendar, which SMS events, which weather provider?
Criteria 13, 14 and 16 leave three choices open: calendar for "connected accounts (staff and/or customer)",
SMS for "at least one" path, and weather provider left to "the integration stage".
- **Why it matters:** DoD 10 asks for one live smoke per service; each choice decides which keys you must create
  in stage 11 and what the smoke test shows.
- **Already built on a guess:** one facility Google Calendar via an OAuth refresh token in env (not per user);
  SMS booking confirmation + reminder for users who opt in; Open-Meteo for weather (no key, needs facility
  lat/lng); Resend for email (agent-log stages 8–9).
- **Default if not asked:** keep all four; per-user calendar sync deferred.

Answer: Accept the default. (Eden, 2026-12-10, given to the agent in the scheduled-run session and recorded here by it.)

---

## Process notes (not spec questions; not counted in the ten)
- **Roadmap numbering drift.** The 2026-12-05 runs used stage numbers 5–15 for work the roadmap lists under other
  numbers (e.g. "stage 6 facility calendar" in the log vs roadmap 6 = spec v2.1 + balance). Roadmap boxes 5 onward
  are still unticked although much of that work is merged. Stage 6 should map each roadmap item to what is already
  on `main` so the grader sees one consistent trail; no renumbering of history.
- **Scheduled task prompt still says Supabase.** The scheduled-run instructions describe React + Supabase
  (Edge Functions), while CLAUDE.md, framing v2 and the code are Next.js + Neon + Clerk on Vercel. This run
  followed CLAUDE.md. Updating the scheduled task text would remove the contradiction.
- **Spec v1 §3 also still names a Supabase Edge Function** as the API host for `balance.ts`. Spec files are never
  edited; spec v2.1 should state that the balance module runs in a Vercel route handler.
