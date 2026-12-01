# Spec v1 — Balanced split (domain core)

Status: draft, to be checked by a reverse interview (docs/prompts/reverse-interview.md) before implementation
Spiral turn: 1
Previous version: none

Structure follows Chapter 6: goal and reason, success criteria, architectural guidance, validation approach, known pitfalls.

## 1. Goal and its reason
Split the players checked in to a game into two teams that are as balanced as possible, plus a waiting list.
This is the core value of the product: lopsided teams are the main reason pickup games stop being fun.
It is built first, as pure logic with no database or UI, so it can be verified exhaustively before anything depends on it.

## 2. Success criteria (testable)
Input: a list of `{ id: string, name: string, rating: number }` in check-in order, and an optional integer `seed`.
Output: `{ teamA, teamB, waiting, ratingDiff }`.

1. With more than 10 players, the first 10 in check-in order play; the rest go to `waiting`, in check-in order.
2. Among all splits of the playing players, the result has the minimum `ratingDiff = |sum(teamA) − sum(teamB)|`.
3. Team sizes differ by at most 1.
4. Every input player appears exactly once in `teamA`, `teamB` or `waiting`.
5. The same input and seed always give the same output; ties between equal splits are broken by the seed.
6. Fewer than 6 or more than 15 players, duplicate ids, or a rating outside 1–10 are rejected with a typed error, not an exception.

| Ratings | Expected `ratingDiff` |
|---|---|
| 10, 9, 8, 7, 6, 5, 4, 3, 2, 1 | 1 |
| 10 × 5 | 0 |
| 10, 1, 1, 1, 1, 1, 1, 1, 1, 1 | 9 |

## 3. Architectural guidance
- Lives in `src/domain/balance.ts` as pure functions: no I/O, no randomness except a seeded PRNG passed in.
- Algorithm: exhaustive search. Ten players have C(10,5)/2 = 126 distinct splits, so trying all of them is instant and
  guarantees the optimum. A greedy method (alternate picks by rating) is simpler but not optimal; it exists only in tests as a baseline.
- The same module will later run inside the API (Supabase Edge Function), so it must not depend on browser or Node APIs.

## 4. Validation approach
- Tests are written from this spec, before the code, by reading the criteria above, not the implementation.
- Unit tests for the acceptance table and each error case.
- Property-based tests (fast-check): criteria 2 (against a brute-force reference), 3, 4 and 5 on random inputs.
- CI runs typecheck, lint and tests on every pull request; no merge without green CI.

## 5. Known pitfalls
- Off-by-one in "first 10 by check-in order" when exactly 10 or 11 players are present.
- Counting each split twice (A/B and B/A), which makes tie-breaking depend on order instead of the seed.
- Floating-point ratings: v1 ratings are integers; later Elo ratings are decimals, so comparisons must not use strict float equality.
- An agent may "fix" a failing property test by narrowing the generator. That is weakening a test and is not allowed.

## Not in v1
Database, API, accounts, ratings updates, UI.
