# CLAUDE.md — root context file

## What the project is
**Hybrid basketball product:** facility operations (courts, groups, individuals, calendar, availability and
conflict detection) as the core system of record, plus pickup teams with balanced splits, a leaderboard, and
NBA-app-style per-game personal stats (post-game box scores). An in-app FAQ assistant can escalate questions
by email to `edenalon05@gmail.com`.

Read **`docs/framing-v2.md`** first (current framing), then the newest spec in `docs/spec/` (today: **`spec-v2.md`**
for product; **`spec-v1.md`** still governs the pure balanced-split domain), then `docs/lessons-learned.md`.
Framing v1 (`docs/framing.md`) is historical only.

## Stack (and why)
- **Frontend + API:** Vercel (target Next.js App Router with Route Handlers). Why: one deploy for the site and
  privileged server writes; course-friendly. The repo may still contain a Vite scaffold until the migration stage.
- **Database:** Neon Postgres; schema only through versioned SQL migrations; **Drizzle or Prisma** (default planning
  assumption: Drizzle). Why: reviewable, reproducible schema; serverless Postgres.
- **Auth:** Clerk with **staff** vs **customer** roles. Why: dedicated user management; ops screens stay staff-only.
- **Domain API writes:** server routes on Vercel for split teams, record result, ratings, calendar mutations.
  Why: ratings and court assignments must be server-authoritative; the client must not edit its own rating.
- **Integrations (no Stripe/payments):** Google Calendar, weather, Google Maps/Places, Twilio SMS, Resend or SendGrid email.
- **Optional later:** Render Pro only if a separate long-running worker/API is justified — not required for the course MVP.
- **Tests:** Vitest, fast-check (property-based), Playwright (E2E at 375px). Why: each definition-of-done item maps to an automated check.
- **Deploy:** Vercel from `main`. Secrets only in env / host settings. Nothing paid required for MVP.

## Structure
```
src/domain/     pure logic (balance, rating, conflict checks). No I/O. Shared with server routes.
src/services/   API clients and integration wrappers
src/components/ reusable UI
src/screens/    pages (or app/ routes after Next migration)
src/models/     TypeScript types matching the database and API
drizzle/ or prisma/  SQL migrations (one concern each) — chosen in the DB stage
tests/          mirrors src/; e2e/ for Playwright
docs/           framing (versioned), specs (one file per version), prompts, reviews, decisions, agent log, lessons learned
```
Directories with their own rules have a short `CLAUDE.md` of their own; read it before editing there.

## Commands
`npm run dev` · `npm test` · `npm run typecheck` · `npm run lint` · `npm run e2e`

## Code-quality expectations
1. Implement only what the current spec says. If the spec is silent or contradictory, stop and say so. Why: guessing hides gaps the spiral should surface.
2. Tests come from the spec, written before the code. Why: tests written from code only confirm the code.
3. Never weaken, skip or delete a test to make it pass; if a test seems wrong, explain and stop. Why: a gate that bends is not a gate.
4. Domain code is pure and fully tested. Why: it is the core value and runs both in the browser and the API.
5. Mobile first: 375px, tap targets ≥ 44px. Why: the app is used on a phone at the court.
6. No secrets in the repo: keys only in environment variables and ignored `.env` files. Why: the repo is public.
7. New dependencies need a one-line reason in the PR. Why: every dependency is attack surface and maintenance.
8. No payments/Stripe unless a new framing/spec version explicitly unlocks them.

## How to work on a task
1. Read the task prompt (it gives intent, spec, context, tools and permissions, limits).
2. Return a plan before writing code. State what you assume and cannot verify. Stop where the files are silent.
3. Work on a branch `stage-N-short-name`; small atomic Conventional Commits (`feat:`, `fix:`, `test:`, `ci:`, `docs:`, `spec:`, `chore:`).
4. Merge to `main` only through a pull request with green CI, using a merge commit (not squash) so each commit stays visible.
5. Save the task prompt in `docs/prompts/`, add an entry to `docs/agent-log.md`, and add anything surprising to `docs/lessons-learned.md`.
6. A run that reveals a new requirement leads to a new spec version (`spec-vN.md`); old versions are never edited. Same for framing (`framing-vN.md`).

## Ask before
Changing the database schema outside a migration, changing auth or role rules, adding a paid service (including Render Pro as required runtime), adding payments, or deleting data.
