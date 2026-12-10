# Spec v2.1 — Hybrid facility + pickup product (turn-1 decisions)

Status: approved by Eden (turn-1 answers, 2026-12-10: "Accept the default" for all ten questions)
Spiral turn: 1 (closed by this version)
Previous version: [`spec-v2.md`](spec-v2.md) — still in force for everything this file does not change.
Balance algorithm: [`spec-v1.md`](spec-v1.md) — unchanged, except §3 hosting (see D11).
Source of the decisions: [`docs/review/turn-1-questions.md`](../review/turn-1-questions.md)

This version changes criteria; it does not repeat spec v2. Each decision says whether `main` already meets it
(as of `3b6b5c8`) or which roadmap stage must deliver it.

## 1. Decisions

| # | Decision | Status on `main` | Delivered by |
|---|---|---|---|
| D1 | Attendance and the team split are stored on the server per pickup session | **Not met** — browser state only; result route trusts client team sides | Stage 12 (tables), 13 (routes) |
| D2 | One global rating per player; group leaderboard = global rating filtered to the group's players | Met (`src/domain/rating.ts`, `rating_history`) | — |
| D3 | Organizer = creator of the pickup reservation; single organizer; staff can do all organizer actions | Met (`src/lib/gameAccess.ts`) | Stage 13 re-tests it on the new routes |
| D4 | Customer self-serve: create a reservation only for their own linked individual; cancel only reservations they created; no edit/move | Met (`src/lib/reservationAccess.ts`) | — |
| D5 | Ratings: integer, start 5, ±1 per game, draw 0, clamp 1–10; history stores the **applied** delta | Met (`src/domain/rating.ts`) | — |
| D6 | Staff may void a final game: reversing rows are appended to `rating_history`, the result can be recorded again; staff may edit box-score typos without touching ratings | **Not met** — second result is 409, no void | Stage 12 (void status), 13 (route) |
| D7 | Organizer may add a named guest with the default rating; guests have no leaderboard row and no rating history until linked to a profile | **Not met** — unknown profile ids rejected | Stage 12 (guest rows), 13 (split/result accept guests) |
| D8 | Conflict = overlap of half-open intervals on the same court among non-cancelled reservations; touching slots allowed; no buffer; no staff override; rejected with HTTP 409 and a typed conflict body; enforced also by a Postgres exclusion constraint | App-layer check met (`src/domain/bookingConflict.ts`); constraint **not met** | Stage 12 (exclusion constraint + test) |
| D9 | Sessions are one-off (no recurrence this turn); timestamps stored UTC; **displayed in `Asia/Jerusalem`** | Storage met; display **fixed in stage 6** (this run); calendar day boundaries still UTC | Stage 6 (display), 13 (day boundaries in availability) |
| D10 | Integrations: one facility Google Calendar (OAuth refresh token in env); SMS booking confirmation + reminder for opted-in users; Open-Meteo weather; Resend email; per-user calendar sync deferred | Met (stages 8–9 on 2026-12-05) | Stage 17 live smokes |
| D11 | The balance module runs in a Vercel route handler (Next.js), not a Supabase Edge Function | Met (`src/domain/balance.ts` imported by server code) | — |

## 2. Criteria that change (replace the spec v2 wording)

**2.3.8 (attendance).** A pickup session has one attendance record per (reservation, player) with status
`in | out | maybe` and a check-in timestamp; check-in order is the order spec v1 rule 1 uses. A player edits only
their own record; the organizer and staff may edit anyone's. The organizer sees the live count of `in`.

**2.3.9 (split).** The split is computed by a server route from the session's `in` records (players and guests),
using spec v1, and stored as team assignments with the waiting list. Requesting a new split replaces the stored one
until a result is recorded.

**2.3.10 (result and ratings).** Only the organizer or staff record a result. The route accepts the winner and box
scores only; team membership is read from the stored split, never from the request. Ratings follow D5. The
criterion is **zero-sum except where the 1–10 clamp applies**; every applied delta is appended to rating history,
which is never updated or deleted. Staff may void a final game (D6): the void appends the negated applied deltas
and reopens the game for a new result.

**2.3.10a (guests).** Guests (D7) play in splits at rating 5 and appear in box scores; they never get rating
history or a leaderboard row. Linking a guest to a profile later is out of scope for this version.

**2.2.6 (conflicts).** Replaced by D8. "Rejected **or** flagged" is resolved as **rejected** (HTTP 409, typed body
naming the conflicting reservation). Two concurrent requests cannot both succeed (exclusion constraint).

**2.3.11 (leaderboard).** Per D2: the group leaderboard ranks the group's players by their global rating; the
facility leaderboard ranks all players with history.

**New 2.5.22 (time).** Every time shown to a user is in `Asia/Jerusalem`, independent of the device's zone,
24-hour format. A 20:00 local booking shows 20:00 in both winter (UTC+2) and summer (UTC+3).

## 3. Validation (additions to spec v2 §4)
- D1/2.3.10: an API test that a result request naming players outside the stored split is rejected (stage 13).
- D5: unit tests for zero-sum away from the clamp and for applied-delta recording at the clamp (exist).
- D6: void appends exactly the negated rows; the leaderboard returns to its pre-game state (stage 13).
- D8: a migration test that two overlapping inserts on the same court fail at the database (stage 12).
- 2.5.22: unit tests on the shared formatter for a winter and a summer date, run in a non-Israel process zone (stage 6).

## 4. Known pitfalls (additions)
- Fixing D1 in the UI only: the security property is that the **server** ignores client-sent teams.
- Updating or deleting rating rows to "undo" a game — voids append, never rewrite.
- Formatting with the device's zone (`toLocaleString(undefined, …)` without `timeZone`) — use the shared formatter.

## Not in v2.1 (deferred)
- Recurring sessions (spec v4, after real use in stage 21).
- Per-user Google Calendar sync.
- Guest-to-profile linking.
