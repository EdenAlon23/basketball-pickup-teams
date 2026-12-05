# Stage 4 prompt: Hybrid MVP stack scaffold

Filled-in copy of the coordinator assignment for stack scaffold (2026-12-05).

```
Implement Hybrid MVP stack scaffold for basketball-pickup-teams.

Plan: plans/hybrid-mvp.plan.md
Prefs: preferences.md
Specs: docs/framing-v2.md, docs/spec/spec-v2.md (on main after PR #3 merge)

Task: Migrate app toward Next.js on Vercel, Neon + Drizzle migrations (SQL), Clerk auth with
staff vs customer roles. Keep meaningful Conventional Commits on branch `stage-4-stack-scaffold`.
Open PR (do not merge). Merge-commit style history.

Scope for this PR (vertical but incomplete product OK):
- Next.js app structure that builds
- Drizzle schema stub + first migration for users/roles linkage to Clerk
- Clerk wiring (env placeholders; document required secrets)
- Update CLAUDE.md / README / .env.example for new stack
- CI still green
- Save prompt under docs/prompts/, agent-log entry

Do NOT implement full booking UI or all integrations in this PR. Do NOT add Stripe.
List assumptions in PR. Report PR URL.
```

## Plan returned (agent, before edits)

1. Branch `stage-4-stack-scaffold` from updated `main` (post PR #3).
2. Replace Vite app shell with Next.js App Router (`app/`), keep Vitest + fast-check, update ESLint/tsconfig for Next.
3. Add Drizzle + Neon serverless client; `profiles` table linking `clerk_user_id` to `staff` | `customer`; first SQL migration under `drizzle/`.
4. Wire `@clerk/nextjs` (provider, middleware, sign-in/up routes, role helper); document secrets in `.env.example` / README; CI uses placeholder env so gates need no live accounts.
5. Update `CLAUDE.md`, README, roadmap note, agent-log, lessons-learned if surprising; open PR with assumptions; do not merge.

## Assumptions the agent could not verify with Eden in-thread

1. Drizzle (not Prisma) is the ORM for the first migration.
2. Authoritative role lives in Neon `profiles.role`; Clerk metadata may mirror later (not required in this PR).
3. Next.js 16 App Router on Vercel is the app framework; Vite is removed in this PR.
4. Public marketing home + sign-in/up stay unauthenticated; other app routes will require Clerk (middleware stub).
5. Course roadmap still lists reverse-interview as stage 4 chronologically; this branch name follows the hybrid MVP plan “scaffold” slice and coordinator task BPT-5.
6. No live Neon or Clerk project is required for CI green — placeholders only.
