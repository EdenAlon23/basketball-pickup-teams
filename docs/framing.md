# Framing — Pickup Teams (v1, superseded)

> **Superseded by [`docs/framing-v2.md`](framing-v2.md).**  
> Framing v1 is kept for the spiral history. The locked product is **hybrid**: facility ops (courts, groups, individuals, calendar, availability/conflicts) as core, plus pickup teams with leaderboard and NBA-app-style per-game personal stats. Stack and DoD live in framing v2 and [`docs/spec/spec-v2.md`](spec/spec-v2.md).  
> Do not treat the out-of-scope list below as current product truth.

---

Framing document in the four parts of Chapter 6: problem statement, stakeholders, definition of done, out of scope.

## 1. Problem statement
Every week, thousands of amateur players organize pickup games (basketball first, then football and
volleyball) through WhatsApp groups. The same problems repeat every time:

- **Who is coming?** Attendance is collected by scrolling a chat ("I'm in", "maybe", "+1"), so the
  organizer never knows until tip-off whether there will be 8 players or 16.
- **Unfair teams.** Teams are picked by captains or at random, so games are often lopsided (21–6),
  the same strong players end up together, and weaker players stop coming.
- **No memory.** Nobody keeps results, so there is no fair, shared picture of each player's level,
  and every argument about "balanced" starts from zero.

The situation to change: a recurring pickup group has no shared, trustworthy record of who is coming,
how strong each player is, and how games turned out, so organizing takes effort and games are often unfair.

## 2. Stakeholders
| Stakeholder | Interest |
|---|---|
| Organizer (primary user) | Knows who is coming; gets fair teams in seconds; less chat management |
| Regular players | Fair, competitive games; see their own rating and history |
| Occasional / new players | Join a group easily; are placed fairly without a known rating |
| Court owners (municipality, school, community center) | Not employed by the project, but games depend on court availability and their rules |
| WhatsApp | The existing channel; the app must work alongside it (share links), not replace it |
| Supabase / hosting provider | Database, auth and API run on their free tier; their limits bound the design |
| Course lecturer | Grades the process trail: spec, context, gates, review, history |

## 3. Definition of done (testable)
Each item names how it is checked.

1. **Groups.** An organizer can create a group and invite players with a link; players join with an email magic link. → E2E test.
2. **Attendance.** For each game session, players mark in / out / maybe, and the organizer sees a live count. → E2E test.
3. **Balanced split.** Given the checked-in players (6–15), the API returns two teams of up to 5 plus a waiting list,
   with the minimum possible difference in total rating. → unit test against a brute-force reference on random inputs.
4. **Valid output.** Every checked-in player appears exactly once (team or waiting list). → property-based test.
5. **Ratings.** Recording a result updates the ratings of the players who played; the sum of their ratings is unchanged (zero-sum). → unit test.
6. **Server authority.** Ratings and results can only change through the API, never by a direct client write; a non-member cannot read a group's data. → database row-level-security tests.
7. **History.** Each player sees their rating over time and past games; the group sees a leaderboard. → integration test.
8. **Mobile.** Every screen works at 375px width with no horizontal scroll, tap targets ≥ 44px. → E2E test at 375px.
9. **Speed.** Splitting 15 players takes under 200 ms. → benchmark test.
10. **Gates.** No change reaches `main` without passing CI: typecheck, lint, unit, E2E, coverage threshold, dependency and secret scanning. → branch protection plus CI.

## 4. Out of scope
- Payments, court booking or renting
- In-app chat (WhatsApp stays the chat; the app shares links into it)
- Live in-game stats (points, rebounds, assists)
- NBA or other external sports data
- A native iOS/Android app (a mobile web app, installable as a PWA, is enough)
- More than one game on one court at the same time (a waiting list is in scope)
- Sports other than basketball in this version (the data model allows them later)
