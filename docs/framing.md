# Framing — Pickup Teams

## Problem statement
Pickup basketball games start with 10–15 players and a few minutes of arguing over who plays with whom.
Teams picked by captains or by "shooting for teams" are often lopsided: one team wins 21–6, the game is
boring for everyone, and the stronger players stay together night after night.

Pickup Teams is a mobile-first web app, used by one organizer on a phone at the court, that splits
the players who showed up into balanced teams in seconds, and learns each player's real level from
game results over time.

## Users
- **Organizer** (primary): the person holding the phone at the court. Enters who showed up, gets teams, records the result.
- **Players** (secondary): see the teams on the organizer's screen. They do not log in.

## Definition of done (testable)
Each item has an automated test or a manual check listed next to it.

1. **Balanced split.** Given N players (6 ≤ N ≤ 15) with ratings, the app returns teams of 5 (plus a
   waiting list when N > 10) where the difference between the teams' rating sums is the smallest
   possible. → unit test comparing against a brute-force reference on random inputs.
2. **Valid output.** Every present player appears exactly once (in a team or on the waiting list);
   no player appears twice. → property-based test.
3. **Deterministic.** The same players and the same seed always produce the same teams. → unit test.
4. **Rating update.** After a result is recorded, winners' ratings go up, losers' go down, and the
   total rating of the 10 players who played is unchanged (zero-sum). → unit test.
5. **Persistence.** Players and ratings survive a page reload. → integration test.
6. **Mobile.** Every screen is usable at 375px width with no horizontal scroll, and tap targets are
   at least 44px. → manual check, recorded in `docs/agent-log.md`.
7. **Speed.** Splitting 15 players takes under 200 ms on a mid-range phone. → benchmark test.
8. **Gates pass.** CI (typecheck, lint, tests) is green on `main`.

## Out of scope
- User accounts, login, or multi-device sync
- Live in-game stats (points, rebounds, assists)
- NBA or any external sports data
- Payments, court booking, chat
- A native iOS/Android app (the mobile web app is enough)
- More than 2 teams playing at once (a waiting list is in scope; 3 courts are not)

## Risks and open questions
- Do self-assigned starting ratings make sense, or should everyone start equal? (to be settled in spec v2)
- How fast should ratings move after one game? (K-factor, to be tuned)
- Players who must, or must not, be on the same team — expected to come up after the first real use.
