# CLAUDE.md — root context file

## What the project is
Pickup Teams: a mobile-first web app for recurring pickup basketball groups. Players mark attendance for each game,
the API splits the checked-in players into balanced teams, results update each player's rating, and the group keeps a shared history.
Read `docs/framing.md` first, then the newest spec in `docs/spec/`, then `docs/lessons-learned.md`.

## Stack (and why)
- **Frontend:** React + Vite + strict TypeScript, installable PWA. Why: one language end to end, fast builds, offline use at the court.
- **Database:** Supabase Postgres, schema only through SQL migrations in `supabase/migrations/`. Why: a reviewable, reproducible schema history.
- **Auth:** Supabase Auth with email magic links. Why: no passwords to store or leak.
- **API:** Supabase Edge Functions (TypeScript) in `supabase/functions/` for every write that matters (split teams, record result, update ratings),
  plus row-level security on every table. Why: ratings must be server-authoritative; a client must not be able to edit its own rating.
- **Tests:** Vitest, fast-check (property-based), Playwright (E2E at 375px). Why: each definition-of-done item maps to an automated check.
- **Deploy:** Netlify or Vercel from `main`. Supabase free tier. Nothing paid.

## Structure
```
src/domain/          pure logic (balance, rating). No I/O. Shared with the Edge Functions.
src/services/        API and Supabase client calls
src/components/      reusable UI
src/screens/         pages
src/models/          TypeScript types matching the database and API
supabase/migrations/ SQL migrations (one concern each)
supabase/functions/  Edge Functions (the API)
tests/               mirrors src/; e2e/ for Playwright
docs/                framing, specs (one file per version), prompts, reviews, decisions, agent log, lessons learned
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

## How to work on a task
1. Read the task prompt (it gives intent, spec, context, tools and permissions, limits).
2. Return a plan before writing code. State what you assume and cannot verify. Stop where the files are silent.
3. Work on a branch `stage-N-short-name`; small atomic Conventional Commits (`feat:`, `fix:`, `test:`, `ci:`, `docs:`, `spec:`, `chore:`).
4. Merge to `main` only through a pull request with green CI, using a merge commit (not squash) so each commit stays visible.
5. Save the task prompt in `docs/prompts/`, add an entry to `docs/agent-log.md`, and add anything surprising to `docs/lessons-learned.md`.
6. A run that reveals a new requirement leads to a new spec version (`spec-vN.md`); old versions are never edited.

## Ask before
Changing the database schema outside a migration, changing auth or row-level security, adding a paid service, or deleting data.
