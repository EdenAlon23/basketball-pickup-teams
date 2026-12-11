# CLAUDE.md — root context file

## What the project is
**Hybrid basketball product:** facility operations (courts, groups, individuals, calendar, availability and
conflict detection) as the core system of record, plus pickup teams with balanced splits, a leaderboard, and
NBA-app-style per-game personal stats (post-game box scores). An in-app FAQ assistant can escalate questions
by email to `edenalon05@gmail.com`.

Read **`docs/framing-v2.md`** first (current framing), then the specs in `docs/spec/`: **`spec-v2.1.md`** is the
approved product spec (amends **`spec-v2.md`**; **`spec-v1.md`** still governs the pure balanced-split domain), and
**`spec-v3.md`** is the newest **draft** (physical schema, role matrix, route and screen lists for stages 12–15; its
§9 open questions await the turn-2 interview, so build on its defaults only once they are answered). Then `docs/lessons-learned.md`.
Framing v1 (`docs/framing.md`) is historical only.

## Stack (and why)
- **Frontend + API:** Next.js App Router on Vercel (Route Handlers for privileged writes). Why: one deploy for
  the site and server-authoritative mutations; course-friendly.
- **Database:** Neon Postgres; schema only through versioned SQL migrations under `drizzle/` via **Drizzle**.
  Why: reviewable, reproducible schema; serverless Postgres.
- **Auth:** Clerk with **staff** vs **customer** roles (authoritative role on `profiles.role`, linked by
  `clerk_user_id`). Why: dedicated user management; ops screens stay staff-only.
- **Domain API writes:** server routes on Vercel for split teams, record result, ratings, calendar mutations.
  Why: ratings and court assignments must be server-authoritative; the client must not edit its own rating.
- **Integrations (no Stripe/payments):** Google Calendar, weather, Google Maps/Places, Twilio SMS, Resend or SendGrid email.
- **Optional later:** Render Pro only if a separate long-running worker/API is justified — not required for the course MVP.
- **Tests:** Vitest, fast-check (property-based), Playwright (E2E at 375px). Why: each definition-of-done item maps to an automated check.
- **Deploy:** Vercel from `main`. Secrets only in env / host settings. Nothing paid required for MVP.

## Structure
```
app/            Next.js App Router pages and layouts
src/domain/     pure logic (balance, rating, conflict checks). No I/O. Shared with server routes.
src/db/         Drizzle schema + lazy Neon client
src/lib/        auth/role helpers and small shared utilities
src/services/   API clients and integration wrappers
src/components/ reusable UI
src/models/     TypeScript types matching the database and API
drizzle/        SQL migrations (one concern each) + Drizzle journal
middleware.ts   Clerk session gate (public marketing/auth routes)
tests/          mirrors src/; e2e/ for Playwright
docs/           framing (versioned), specs (one file per version), prompts, reviews, decisions, agent log, lessons learned
```
Directories with their own rules have a short `CLAUDE.md` of their own; read it before editing there.

## Commands
`npm run dev` · `npm test` · `npm run typecheck` · `npm run lint` · `npm run build` · `npm run db:generate` · `npm run db:migrate` · `npm run e2e`

## Code-quality expectations
1. Implement only what the current spec says. If the spec is silent or contradictory, stop and say so. Why: guessing hides gaps the spiral should surface.
2. Tests come from the spec, written before the code. Why: tests written from code only confirm the code.
3. Never weaken, skip or delete a test to make it pass; if a test seems wrong, explain and stop. Why: a gate that bends is not a gate.
4. Domain code is pure and fully tested. Why: it is the core value and runs both in the browser and the API.
5. Mobile first: 375px, tap targets ≥ 44px. Why: the app is used on a phone at the court.
6. No secrets in the repo: keys only in environment variables and ignored `.env` files. Why: the repo is public.
7. New dependencies need a one-line reason in the PR. Why: every dependency is attack surface and maintenance.
8. No payments/Stripe unless a new framing/spec version explicitly unlocks them.
9. Schema changes only through SQL migrations in `drizzle/`. Why: Neon history must stay reviewable.

## How to work on a task
1. Read the task prompt (it gives intent, spec, context, tools and permissions, limits).
2. Return a plan before writing code. State what you assume and cannot verify. Stop where the files are silent.
3. Work on a branch `stage-N-short-name`; small atomic Conventional Commits (`feat:`, `fix:`, `test:`, `ci:`, `docs:`, `spec:`, `chore:`).
4. Merge to `main` only through a pull request with green CI, using a merge commit (not squash) so each commit stays visible.
5. Save the task prompt in `docs/prompts/`, add an entry to `docs/agent-log.md`, and add anything surprising to `docs/lessons-learned.md`.
6. A run that reveals a new requirement leads to a new spec version (`spec-vN.md`); old versions are never edited. Same for framing (`framing-vN.md`).

## Ask before
Changing the database schema outside a migration, changing auth or role rules, adding a paid service (including Render Pro as required runtime), adding payments, or deleting data.
