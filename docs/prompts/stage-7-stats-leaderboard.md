# Stage 7 prompt: stats and leaderboard

Filled-in copy for the hybrid MVP stats/leaderboard slice, run 2026-12-05.

```
Implement stats and leaderboard (NBA-app style) for basketball-pickup-teams Hybrid MVP.

Plan: /cursor/stores/self/plans/hybrid-mvp.plan.md
Prefs: /cursor/stores/self/preferences.md
Specs: docs/framing-v2.md, docs/spec/spec-v2.md. Balance domain already on main (`src/domain/balance.ts`). Facility calendar on main (PR #6).

Branch `stage-7-stats-leaderboard`. Conventional Commits. Open PR; do not merge.

Deliver:
- Schema/migrations for games, box scores / per-player game stats, leaderboard aggregates as needed
- APIs (Clerk-gated) to record post-game stats and read personal history + group leaderboard
- Mobile-first UI screens for personal game detail + leaderboard
- Pure domain helpers + tests where logic belongs
- Wire to pickup sessions / reservations sensibly (state assumptions in PR)
- Prompt + agent-log
No Stripe; don't own FAQ bot or external integrations (parallel workers).

Report PR URL.
```

## Plan returned (agent, before code)
1. Pure domain first: `boxScore.ts` (validate lines), `rating.ts` (zero-sum ±1 on 1–10 scale), `leaderboard.ts` (competition ranks + aggregates); Vitest + fast-check; `gameAccess` helpers.
2. Drizzle schema + hand-written `drizzle/0002_games_stats_leaderboard.sql`: `profiles.rating`, `games` (1:1 pickup reservation), `player_game_stats`, append-only `rating_history`.
3. Clerk-gated routes: `POST/GET /api/games`, `GET /api/games/[id]`, `POST /api/games/[id]/result`, `GET /api/leaderboard`, `GET /api/me/history`.
4. UI: `/leaderboard`, `/games/[id]` box score + record form; calendar “Box score” on pickup reservations.
5. Docs: this prompt + `docs/agent-log.md`. No Stripe / FAQ / integrations.

## Assumptions the agent could not verify
- Attendance and `team_assignments` tables are not built yet — team sides live on box-score lines.
- One game row per pickup reservation (unique `reservation_id`).
- Staff or reservation creator may record results (organizer = creator until a privilege model lands).
- New profiles start at rating 5; win/loss step is ±1 with clamp to [1, 10].
- Group leaderboard scopes via `games.group_id` copied from the reservation; facility scope lists all profiles.
- Rating writes are server-only sequential Neon HTTP updates (no interactive transaction in this driver).
