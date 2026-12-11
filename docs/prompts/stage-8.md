# Stage 8 prompt: draft spec v3 (physical schema, roles, API routes, screens)

Filled-in copy of `task-template.md` for roadmap stage 8 (scheduled agent run, 2026-12-11).
Commit before the run: `0d517dc` (main after PR #18).

```
Draft docs/spec/spec-v3.md: the Neon schema, the Clerk role model, the Vercel API routes and the screens that
stages 12–15 will build.
Intent. Spiral turn 2 starts here. Spec v2 named data areas only logically and left DDL, the route list and the
  screen list to "a later spec"; spec v2.1 decided behaviour (D1–D11) and assigned four undelivered decisions to
  stages 12–13. Stages 12 (migrations), 13 (routes) and 15 (screens) need one document that says exactly which
  tables, constraints, routes and screens to build, so those runs implement a spec instead of inventing one.
Specification.
• Physical schema for every table spec v2 §3.2 names (profiles, courts, groups, individuals, reservations,
  attendance, team assignments, games, rating history, player_game_stats), stating per table: columns, types,
  nullability, keys, foreign keys, checks, indexes, and whether the table exists on main or is new.
• Decisions D1, D6, D7, D8 of spec v2.1 expressed as tables and constraints (stored split, void, guests,
  exclusion constraint), each traceable to its decision id.
• Clerk role model: where the role lives, how a user gets a profile, how staff is granted, what each role may do
  (a permission matrix the route tests can be written from).
• Route list: method, path, who may call, request, success and error responses (status + typed code). Mark each
  route as existing, changed or new.
• Screen list: route, role, data source, primary action, state on main (demo data vs live API).
• Testable criteria and a validation section in the Chapter 6 structure.
• Where the existing specs are silent, write the gap as a numbered open question with the default this spec
  assumes; do not decide it silently. These feed the stage-10 reverse interview.
Context. CLAUDE.md, docs/framing-v2.md, docs/spec/spec-v1.md, spec-v2.md, spec-v2.1.md, docs/review/turn-1-questions.md,
  docs/lessons-learned.md, src/db/schema.ts, drizzle/*.sql + drizzle/meta, app/api/**/route.ts, src/lib/auth.ts,
  roles.ts, gameAccess.ts, reservationAccess.ts, middleware.ts, app/*/page.tsx, scripts/seed-demo.sql, README.md.
Tools and permissions. Read the repo; npm scripts; git on branch stage-8-spec-v3; push; open a PR and merge it
  with a merge commit after green CI. May not: edit spec-v1/v2/v2.1 or framing, write or change migrations or
  schema.ts (stage 12), change routes or auth code (stage 13), change role rules, add dependencies, weaken tests.
Limits. docs/spec/spec-v3.md (new), docs/prompts/stage-8.md (this file), CLAUDE.md (point to spec v3 as the
  newest draft), docs/roadmap.md (tick 8), docs/agent-log.md, docs/lessons-learned.md.
Return your plan before writing any code. State what you are assuming that
you cannot verify, and stop where the files are silent. Do not write code yet.
```

## Plan returned (agent, before writing)
1. Inventory `main`: tables and constraints in `drizzle/0000–0003`, routes and their guards, pages and whether they
   read live APIs or demo data. Record each as "exists / changes / new" so the spec doubles as a gap list.
2. Write spec v3 in the Chapter 6 structure: goal; criteria; §3 physical schema (existing tables + changes, then
   new tables `guests`, `session_attendance`, `team_splits`, `team_assignments`, `game_results`), DB-level rules
   (exclusion constraint, append-only trigger), indexes; §4 role model + permission matrix; §5 route table;
   §6 screen table; validation; pitfalls; open questions with defaults.
3. Docs only: no migration, no route, no schema.ts change. Gates still run (typecheck, lint, unit, format) to show
   the branch is clean, and CI on the PR.
4. Point CLAUDE.md at spec v3 as the newest draft (v2.1 stays approved until turn 2 answers land).

## Assumptions the agent could not verify
- The scheduled prompt that runs this stage still describes the old stack (React + Supabase Edge Functions).
  CLAUDE.md, framing v2 and spec v2.1 D11 lock Next.js on Vercel + Neon + Clerk; CLAUDE.md wins.
- Spec v3 is a **draft** until the stage-10 reverse interview and Eden's stage-11 answers; the schema choices in it
  are proposals with reasons, not approved decisions.
- `drizzle/meta` holds a snapshot only for `0001`, while the journal lists `0000–0003`. Stage 12 must regenerate or
  hand-write additive SQL (lesson 2026-12-05); spec v3 states this as a constraint, it does not fix it.
