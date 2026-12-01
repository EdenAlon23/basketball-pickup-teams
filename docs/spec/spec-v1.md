# Spec v1 — Balanced split

Status: current
Spiral turn: 1
Previous version: none

## Goal
Given the players who showed up, produce 2 balanced teams of 5 and a waiting list.

## Inputs
- A list of present players: `{ id: string, name: string, rating: number }`
- Rating is an integer from 1 to 10 in v1.
- 6 ≤ number of players ≤ 15. With fewer than 10 players, teams are split as evenly as possible (e.g. 4 vs 4, 4 vs 3).
- An optional `seed` (integer) for tie-breaking.

## Output
```ts
{
  teamA: Player[];
  teamB: Player[];
  waiting: Player[];      // players not in this game, in arrival order
  ratingDiff: number;     // |sum(teamA) - sum(teamB)|
}
```

## Rules
1. With more than 10 players, the first 10 in arrival order play; the rest go to `waiting`.
2. Among all possible splits of the playing players, choose one with the minimum `ratingDiff`.
3. If several splits tie, choose one using the `seed`, so the same input always gives the same output.
4. Team sizes differ by at most 1.

## Algorithm (and why)
Exhaustive search over all splits. With 10 players there are C(10,5)/2 = 126 splits, so trying all of them is
instant and guarantees the optimum. A greedy method ("alternate picks by rating") is simpler but not
optimal, and is used only as a baseline in tests.

## Acceptance examples
| Ratings | Expected `ratingDiff` |
|---|---|
| 10, 9, 8, 7, 6, 5, 4, 3, 2, 1 | 1 (sum 55 is odd) |
| 5 × 10 | 0 |
| 10, 1, 1, 1, 1, 1, 1, 1, 1, 1 | 9 |

## Not in v1
Rating updates, persistence, the UI beyond one screen, player constraints.
