# Agent log

One entry per agent run. Write it right after the run, not later.

---

## 2026-12-11: Stage 8, draft spec v3 (scheduled agent run)
- **Spec:** v3 (new, draft; opens spiral turn 2) on top of approved v2.1; v1 for the balance core
- **Prompt:** [`docs/prompts/stage-8.md`](prompts/stage-8.md)
- **Asked the agent:** draft `docs/spec/spec-v3.md`: Neon schema (courts, parties, calendar, attendance, games, ratings, player_game_stats), Clerk role model, Vercel API routes, screens.
- **Plan:** inventory `main` (migrations 0000–0003, 15 route files and their guards, 12 pages and whether they read live APIs or demo data); mark every table, route and screen as exists / changes / new; express spec v2.1 D1, D6, D7, D8 as tables and constraints; write a permission matrix the stage-13 authorization tests can be read from; put every gap the earlier specs leave open into §9 as a question with the default assumed. Docs only.
- **Result:** branch `stage-8-spec-v3`. `docs/spec/spec-v3.md`: 14 testable criteria (3.1–3.14); physical schema with five new tables (`guests`, `session_attendance`, `team_splits`, `team_assignments`, `game_results`), changes to five existing ones (exclusion constraint with `btree_gist`, append-only trigger on `rating_history`, participant check profile-or-guest, one-individual-per-profile index, numeric court coordinates); 4-actor permission matrix; 30-row route table (9 new, 6 changed) with typed error codes; screen table; 11 open questions. CLAUDE.md points at v3 as draft. No code, schema or migration changes; no new dependencies.
- **Gates:** local `npm ci`, `typecheck`, `lint`, `test` (146/146), `format:check` exit 0 (docs are excluded from Prettier by `.prettierignore`); CI on the PR.
- **What I learned about the requirements:** writing the physical schema surfaced three problems no earlier spec named. (1) `POST /api/games/[id]/result` writes box scores, rating rows, profile ratings and the game status one after another on the Neon HTTP driver, with no transaction: a double-tap can apply ratings twice, so "zero-sum, append-only" also needs atomicity (criterion 3.11, interactive transaction in stage 13). (2) `groups` has no members, so "the group's players" (D2) and "who may mark attendance" have no data behind them (Q-2). (3) `drizzle/meta` has a snapshot only for 0001 while four migrations are journaled, so the next `db:generate` would re-emit applied tables. The scheduled prompt still describes React + Supabase Edge Functions; CLAUDE.md (Next.js/Neon/Clerk) was followed.
- **Commit before run:** `0d517dc` (main after PR #18)
- **Run type:** scheduled agent run

---

## 2026-12-10: Stage 6, spec v2.1 from turn-1 answers (agent run, same session as stage 7)
- **Spec:** v2.1 (new; amends v2) + v1 for the balance core
- **Prompt:** [`docs/prompts/stage-6.md`](prompts/stage-6.md)
- **Asked the agent:** after Eden answered stage 5 ("Accept the default") in the session, record the answers, write spec v2.1 from them, and change code that disagrees where no new tables or routes are needed; verify `balance.ts` against spec v1.
- **Plan:** answers recorded under all ten questions with attribution; spec v2.1 as a decision table D1–D11 with "met on main" or the roadmap stage that delivers it, plus rewritten criteria; tests first for a shared `Asia/Jerusalem` formatter, then switch five views to it.
- **Result:** branch `stage-6-spec-v2-1`. `docs/spec/spec-v2.1.md`; `src/lib/facilityTime.ts` + 6 tests (winter/summer DST, past-midnight local, process-zone independence checked under `TZ=America/New_York`); BookingCalendar (was UTC), GameDetail, Leaderboard, Stats and RentalLog views now display facility time. `balance.ts` unchanged: its 22 spec-v1 tests pass. CLAUDE.md points to spec v2.1. No new dependencies.
- **Gates:** local `typecheck`, `lint`, `test` (146/146), `format:check`, `build` exit 0. Local E2E could not launch a browser (sandbox Chromium build ≠ repo Playwright version) — environment, not a test failure; E2E runs in CI.
- **What I learned about the requirements:** of ten accepted defaults, five were already met, one was a one-file display fix, and four (server-side attendance/split, result void, guests, DB exclusion constraint) need tables and routes, so they are assigned to stages 12–13 instead of being squeezed into a spec stage. D1 is a security gap, not a feature: until stage 13 the result route still trusts client-sent teams. Calendar *day* boundaries are still UTC; spec v2.1 assigns them to stage 13.
- **Commit before run:** `3b6b5c8` (main after PR #17)
- **Run type:** agent run continued in the scheduled session after Eden's live answer.

---

## 2026-12-10: Stage 7, gate proof (scheduled agent run)
- **Spec:** v1 (criterion 2, balance acceptance case) — no spec change
- **Prompt:** [`docs/prompts/stage-7.md`](prompts/stage-7.md)
- **Asked the agent:** break one test on a branch, open a PR, confirm CI is red, record the link, close without merging.
- **Plan:** flip the spec v1 acceptance case "ratings 10..1 → ratingDiff 1" to expect 2; confirm red locally; push; read the CI job's step results; close unmerged. Log on a separate branch.
- **Result:** [PR #16](https://github.com/EdenAlon23/basketball-pickup-teams/pull/16) (closed, not merged). Locally 1 failed / 21 passed, exit 1. CI [run 48614614634](https://github.com/EdenAlon23/basketball-pickup-teams/actions/runs/48614614634): job "Typecheck, lint, unit tests" **failed at the Unit tests step** (checkout, install, typecheck, lint green), so the red is caused by the broken test and nothing else. Playwright smoke stayed green (it does not run unit tests). `main` never received the broken commit. No new dependencies.
- **Gates:** the gate fired as designed. But GitHub reported the PR as `mergeable_state: unstable`, not `blocked`: without branch protection a red check does not prevent the merge button.
- **What I learned about the requirements:** "no gate, no merge" (framing DoD) needs both halves: the check going red (now proven) and `main` protection requiring it (roadmap stage 20, Eden). Until stage 20 is done the agent's own check of step results before merging is the only enforcement.
- **Commit before run:** `e521db0` (main after PR #15)
- **Run type:** scheduled agent run. Stage 5 still unanswered (by date Dec 6 passed): reminder sent to Eden again. Stage 6 skipped because it depends on stage 5.

---

## 2026-12-09: Stage 4b, reverse interview on spec v2 (scheduled agent run)
- **Spec:** v2 (draft, under review) with framing v2; spec v1 for the balance core
- **Prompt:** [`docs/prompts/stage-4b.md`](prompts/stage-4b.md) using [`reverse-interview.md`](prompts/reverse-interview.md)
- **Asked the agent:** find what spec v2 leaves open; at most ten questions, most consequential first, each with the default an implementer would assume; no spec or code changes.
- **Plan:** cross-check spec v2 criteria and its eight assumptions against merged code and the "learned" lines of the 2026-12-05 runs; rank data-model and authorization gaps above UI/integration defaults; name the code that already depends on each default.
- **Result:** branch `stage-4b-reverse-interview`; [`docs/review/turn-1-questions.md`](review/turn-1-questions.md) with 10 questions (attendance/split persistence, rating scope, organizer, customer self-serve, clamp vs zero-sum, result correction, guests, conflict semantics, recurrence/time zone, integration choices) plus process notes. While checking Q9 found a real defect: `BookingCalendar` displays times in UTC. Not fixed here (docs-only stage); recorded for stage 6. No new dependencies.
- **Gates:** local `npm ci`, `typecheck`, `lint`, `test` (140/140), `format:check` exit 0; CI on the PR.
- **What I learned about the requirements:** spec v2 is most open exactly where the earlier runs moved fastest. Attendance and the team split are required to be server-side (§2.3.8–9) but exist only in browser state, and the result route trusts client-sent team sides, so DoD 7 ("clients cannot write ratings") is only partly true today. Criterion 6 offers two incompatible behaviours ("rejected or flagged"), and "zero-sum" cannot hold at the 1–10 clamp. All three need Eden's answer before spec v2.1.
- **Commit before run:** `7c01053` (main after PR #14)
- **Run type:** scheduled agent run. Stage 5 reminder sent to Eden (its "by" date, Dec 6, has passed).

---

## 2026-12-05: Stage 15, desktop layout mode
- **Spec:** framing v2 + Stitch brief; responsive shell upgrade (not a new product spec version)
- **Prompt:** [`docs/prompts/stage-15-desktop-layout.md`](prompts/stage-15-desktop-layout.md)
- **Asked the agent:** ship desktop mode (≥1024px) that uses the full viewport; keep mobile Stitch bottom-nav shell; expand Complex/home/rentals/pickup/stats; Playwright desktop coverage; branch + ready PR with merge-commit preference.
- **Plan:** CSS `@media (min-width: 1024px)` widen shell + left side rail; hide bottom nav on desktop; home two-column below hero; complex zoom beside grid; rental/player grids; e2e @ 1280px.
- **Result:** branch `cursor/stage-15-desktop-layout-7ff2`. Side rail primary nav + wider Stitch content; mobile unchanged. No new dependencies.
- **Gates:** local `typecheck`, `lint`, `test`, `format:check`, `build` (bypass), `e2e` expected green.
- **What I learned about the requirements:** desktop empty gutters came from a hard `--st-shell: 26.5rem` phone column centered on all widths — responsive upgrade of the same shell beats a second product surface.
- **Commit before run:** `85e86c0` (main after PR #13)
- **Run type:** Project coordinator assignment (BPT-14 Desktop layout mode / Pickup Teams UI design)

---

## 2026-12-05: Stage 14, Google Stitch UI
- **Spec:** framing v2 + Stitch implementation brief (Project store); visual system not a new product spec version
- **Prompt:** [`docs/prompts/stage-14-stitch-ui.md`](prompts/stage-14-stitch-ui.md)
- **Asked the agent:** ship Eden’s Stitch dark cyan/orange UI (fonts, bottom nav, Home/Complex/Rentals/Pickup/Stats/Players/Staff/Clerk chrome); wire Neon/Clerk/APIs with demo fallbacks; branch `stage-14-stitch-ui`; open PR; supersede #12; 375px + ≥44px taps.
- **Plan:** CSS design tokens + AppShell; interactive Complex/Rentals/Pickup; restyle real Clerk; staff gate via `/api/me`; update HomeShell + e2e smoke; leave legacy calendar/leaderboard/assistant linked.
- **Result:** branch `stage-14-stitch-ui`. Stitch shell and screens with demo data when APIs thin; court zoom/add/remove; rental filters; 3-stage pickup using `balanceTeams`; Staff Hub staff-gated. No new npm dependencies (Google fonts via `next/font` + Material Symbols CSS import).
- **Gates:** local `typecheck`, `lint`, `test`, `format:check`, `build` (bypass), `e2e` expected green.
- **What I learned about the requirements:** Stitch “Staff Mode” / Player–Staff sign-in chrome maps to Neon `profiles.role` + real Clerk — never invent password auth. Prefer a new PR that supersedes stage-13 UI (#12) rather than merging the green/amber design first.
- **Commit before run:** `d577b5c` (main)
- **Run type:** Project coordinator assignment (BPT-13 Pickup Teams UI design / Stitch)

---

## 2026-12-05: Stage 10, polish and deploy readiness
- **Spec:** framing v2 + spec v2 §2.5 (375px E2E, CI, deploy); hybrid MVP plan polish-deploy todo
- **Prompt:** [`docs/prompts/stage-10-polish-deploy.md`](prompts/stage-10-polish-deploy.md)
- **Asked the agent:** Playwright smoke at 375px (home/assistant/calendar/leaderboard) without live secrets; Neon demo seed; Vercel config + README deploy steps; quick tap-target polish; prompt + agent-log; branch `stage-10-polish-deploy`; open PR without merging; no paid services.
- **Plan:** CI-only `E2E_AUTH_BYPASS` + Playwright API mocks; `scripts/seed-demo.sql` + `db:seed`; minimal `vercel.json` + README; CSS tap targets; document assumptions.
- **Result:** branch `stage-10-polish-deploy`. Playwright smoke in CI (Chromium, 375px); demo seed for courts/groups/bookings; deploy docs for Vercel/Neon/Clerk; nav tap targets ≥44px. New dep: `@playwright/test` (E2E runner).
- **Gates:** local `typecheck`, `lint`, `test`, `format:check`, `build` (with bypass), `e2e` expected green; CI unit job + e2e job.
- **What I learned about the requirements:** full Clerk testing tokens / live Neon E2E are not required for this polish slice when bypass + mocks are documented; production must never set the bypass flags.
- **Commit before run:** `5d5dd5e`
- **Run type:** Project coordinator assignment (BPT-11 polish and deploy)

---

## 2026-12-05: Stage 9, external integrations (no Stripe)
- **Spec:** framing v2 + spec v2 §2.4 (Google Calendar, weather, Maps/Places, Twilio SMS); Resend already on main
- **Prompt:** [`docs/prompts/stage-9-external-integrations.md`](prompts/stage-9-external-integrations.md)
- **Asked the agent:** working stubs/adapters + env placeholders; real paths when keys present; domain helpers + tests; Clerk-gated APIs; minimal calendar/facility UI hooks; branch `stage-9-external-integrations`; open PR without merging; no Stripe.
- **Plan:** tests-first pure advisory/maps/calendar/SMS helpers; fetch-based services (Open-Meteo default); migration for outdoor/maps/calendar/SMS fields; weather + calendar-sync + SMS + me PATCH routes; calendar UI banners/actions; document secrets.
- **Result:** branch `stage-9-external-integrations`. Open-Meteo/OpenWeather weather advisory on outdoor courts; Google Calendar sync on booking; Maps open/embed on facility courts; Twilio confirmation/reminder path with SMS opt-in. No new npm dependencies (HTTP via `fetch`).
- **Gates:** local `typecheck`, `lint`, `test`, `format:check`, `build` expected green; CI placeholders unchanged (integration secrets not required for unit gates).
- **What I learned about the requirements:** spec leaves weather provider brand open — chose Open-Meteo as zero-key default. Calendar “connected accounts” interpreted as facility OAuth refresh token in env for MVP (not per-user Clerk OAuth yet).
- **Commit before run:** `6b8a33d`
- **Run type:** Project coordinator assignment (BPT-10 external integrations)

---

## 2026-12-05: Stage 8, FAQ assistant bot
- **Spec:** framing v2 + spec v2 §2.4 (assistant FAQ + email to `edenalon05@gmail.com`); no LLM
- **Prompt:** [`docs/prompts/stage-8-faq-assistant.md`](prompts/stage-8-faq-assistant.md)
- **Asked the agent:** in-app FAQ assistant UI, curated KB matching, Resend ask/contact API with env placeholders, tests for pure FAQ logic, prompt + agent-log; branch `stage-8-faq-assistant`; open PR without merging; no calendar/stats/other integrations/Stripe.
- **Plan:** tests-first `matchFaq` + ask validation; Resend service + `POST /api/assistant/ask`; `/assistant` mobile UI + home link; document secrets; atomic Conventional Commits.
- **Result:** branch `stage-8-faq-assistant`. Pure FAQ matcher over curated facility/pickup entries; Ask-more email via Resend (503 when unset); public `/assistant` page. New dep: `resend` (official SDK for assistant escalation mail).
- **Gates:** local `typecheck`, `lint`, `test`, `format:check`, `build` expected green; CI placeholders unchanged (Resend not required for unit gates).
- **What I learned about the requirements:** spec forbids inventing policies — unmatched queries open email escalation instead of hallucinating. Assistant left public (contact-style) because spec §2.4 does not require a Clerk session for FAQ reads or ask-more.
- **Commit before run:** `5f4c61e`
- **Run type:** Project coordinator assignment (BPT-9 FAQ assistant bot)

---

## 2026-12-05: Stage 7, stats and leaderboard
- **Spec:** framing v2 + spec v2 (leaderboard + post-game personal box scores); rating scale from spec v1
- **Prompt:** [`docs/prompts/stage-7-stats-leaderboard.md`](prompts/stage-7-stats-leaderboard.md)
- **Asked the agent:** games/box-score/rating schema + migrations, Clerk-gated APIs to record stats and read history/leaderboard, mobile UI, pure domain + tests, wire to pickup reservations; branch `stage-7-stats-leaderboard`; open PR without merging; no Stripe/FAQ/integrations.
- **Plan:** domain `boxScore` / `rating` / `leaderboard` + access helpers first; Drizzle `0002_games_stats_leaderboard`; APIs under `/api/games`, `/api/leaderboard`, `/api/me/history`; `/leaderboard` + `/games/[id]` UI; calendar “Box score” for pickup sessions; prompt + agent-log.
- **Result:** branch `stage-7-stats-leaderboard`. Pending→final game flow with zero-sum rating history; NBA-style box score and standings screens. Attendance/team_assignments still deferred.
- **Gates:** local `typecheck`, `lint`, `test`, `format:check`, `build` expected green; CI on the PR.
- **What I learned about the requirements:** spec v2 is silent on rating step size and starting rating (used ±1 and default 5); silent on transactionality for Neon HTTP (sequential writes); organizer privilege modeled as reservation creator until a later stage.
- **Commit before run:** `5f4c61e`
- **Run type:** Project coordinator assignment (BPT-8 stats and leaderboard)

---

## 2026-12-05: Stage 6, facility calendar core
- **Spec:** framing v2 + spec v2 (facility ops vertical slice); conflict rules domain-pure
- **Prompt:** [`docs/prompts/stage-6-facility-calendar.md`](prompts/stage-6-facility-calendar.md)
- **Asked the agent:** courts/groups/individuals/reservations schema + migrations, Clerk role-gated Next API, minimal calendar UI, conflict tests; branch `stage-6-facility-calendar`; open PR without merging; no Stripe/integrations.
- **Plan:** tests-first conflict domain; access helpers; Drizzle `0001_facility_calendar`; `/api/courts|groups|individuals|reservations|me`; `/calendar` day list + create; prompt + agent-log.
- **Result:** branch `stage-6-facility-calendar`. Pure `validateReservationSlot` + access tests; schema/migration; staff/customer API gates with 409 conflicts; mobile-first calendar UI. Integrations deferred.
- **Gates:** local `typecheck`, `lint`, `test` (51), `format:check`, `build` exit 0; CI expected green on the PR.
- **What I learned about the requirements:** drizzle-kit `generate` without a prior snapshot re-emitted `profiles`/`user_role` in the new SQL — migration file was hand-trimmed to additive-only. Spec silent on interval openness (chose half-open) and on Postgres exclusion constraints (app-layer for this slice).
- **Commit before run:** `24eb411`
- **Run type:** Project coordinator assignment (BPT-7 facility calendar core)

---

## 2026-12-05: Stage 4, hybrid MVP stack scaffold
- **Spec:** framing v2 + spec v2 (scaffold only; no booking UI)
- **Prompt:** [`docs/prompts/stage-4-stack-scaffold.md`](prompts/stage-4-stack-scaffold.md)
- **Asked the agent:** migrate toward Next.js on Vercel, Neon + Drizzle SQL migrations, Clerk staff/customer roles; open PR; do not merge; no Stripe / full booking UI.
- **Plan:** replace Vite with Next App Router; `profiles` migration linking `clerk_user_id` → role; Clerk provider/middleware/sign-in routes; update CLAUDE/README/`.env.example`; CI placeholders for Clerk/Neon; atomic Conventional Commits on `stage-4-stack-scaffold`.
- **Result:** branch `stage-4-stack-scaffold`. Next.js app builds; Drizzle schema + `drizzle/0000_profiles_clerk_roles.sql`; Clerk wiring with env placeholders; docs and CI updated. Booking UI and integrations deferred.
- **Gates:** `typecheck`, `lint`, `test`, and `build` expected green locally and in CI (CI supplies placeholder Clerk/Neon env).
- **What I learned about the requirements:** course roadmap stage 4 was reverse-interview; hybrid MVP plan pulled stack scaffold forward — recorded as roadmap item 4 with reverse-interview as 4b. Authoritative roles live in Neon `profiles`, not only Clerk metadata.
- **Commit before run:** `91bd0d0`
- **Run type:** Project coordinator assignment (BPT-5 stack scaffold)

---

## 2026-12-05: Stage 5, pure team-balance domain
- **Spec:** v1 (balanced split domain core); framing v2 for product context
- **Prompt:** [`docs/prompts/stage-5-balance-domain.md`](prompts/stage-5-balance-domain.md)
- **Asked the agent:** implement pure `balanceTeams` from spec v1 (tests first, Vitest + fast-check), branch `stage-5-balance-domain`, open PR without merging; leave Next/Neon/Clerk scaffold alone; keep a shared domain path.
- **Plan:** `src/domain/balance.ts` (CLAUDE.md layout — shared by Vite now and Next later); tests in `tests/domain/balance.test.ts`; exhaustive unique partitions + seeded Mulberry32 ties; typed `BalanceOutcome` errors.
- **Result:** branch `stage-5-balance-domain`. 25 unit/property tests green locally with typecheck, lint, format. No scaffold/stack migration files touched. No new dependencies.
- **Gates:** local `typecheck`, `lint`, `test` (25/25), `format:check` exit 0; CI expected green on the PR.
- **What I learned about the requirements:** spec v1 is silent on default seed (used `0`), on error code names (introduced four typed codes), and on within-team ordering (kept check-in order). Odd playing counts put `floor(n/2)` on team A. Path choice: stay under `src/domain` rather than inventing `packages/domain` while another worker owns the Next migration.
- **Commit before run:** `91bd0d0`
- **Run type:** Project coordinator assignment (hybrid MVP pickup-domain slice)

---

## 2026-12-05: Stage 3, hybrid product framing (docs pivot)
- **Spec:** framing v2 + spec v2 (draft); spec v1 retained as balance domain core
- **Prompt:** [`docs/prompts/stage-3-hybrid-framing.md`](prompts/stage-3-hybrid-framing.md)
- **Asked the agent:** rewrite in-repo docs for Eden’s locked hybrid product (facility ops + pickup teams/stats) and locked stack (Vercel, Neon, Clerk; listed integrations; FAQ assistant; no Stripe); open a PR; write a short Project-store summary.
- **Plan:** versioned framing/spec (do not replace v1 as sole truth); update CLAUDE.md + roadmap; supersession banner on framing v1; README alignment; assumptions listed in PR; no application code.
- **Result:** branch `stage-3-hybrid-framing`. Added `docs/framing-v2.md`, `docs/spec/spec-v2.md`, prompt; updated `CLAUDE.md`, `docs/roadmap.md`, `docs/framing.md` (banner), `README.md`, agent-log, lessons-learned. No runtime/code changes.
- **Gates:** docs-only; existing CI (typecheck/lint/unit) unchanged and still expected green.
- **What I learned about the requirements:** framing v1 explicitly outscoped court booking and live/personal stats; the locked hybrid product brings reservations/availability and post-game box scores back in, and replaces Supabase/Netlify-or-Vercel free-tier framing with Neon + Clerk + Vercel API routes. Spec v1 balance algorithm stays. Course bar (DB + external APIs + working site) is now explicit in framing-v2 DoD and the roadmap integration stage.
- **Commit before run:** `97dbb5f`
- **Run type:** Project coordinator assignment (hybrid pivot)

---

## 2026-12-03: Stage 2, CI gate (scheduled agent run)
- **Spec:** v1 (draft; not implemented in this stage)
- **Prompt:** [`docs/prompts/stage-2.md`](prompts/stage-2.md)
- **Asked the agent:** a GitHub Actions workflow running typecheck, lint and tests on every push and PR.
- **Plan:** one workflow `.github/workflows/ci.yml`, one job; Node from `.nvmrc`, `npm ci`, then Typecheck, Lint and Unit tests as
  separate named steps; `permissions: contents: read`, no secrets, concurrency cancels superseded runs, 10-minute timeout; CI badge in the README.
- **Result:** branch `stage-2-ci-gate`. The workflow ran on GitHub on the branch push and every step passed
  (run 47172381440: checkout, setup-node, install, typecheck, lint, unit tests 3/3). No application code or tests changed; no new dependencies.
- **Gates:** locally `npm ci`, `typecheck`, `lint`, `test` (3/3) and `format:check` exit 0; in CI the same three gates green on push and on the PR.
  That the gate turns red on a real failure is not proven here; that is stage 6 (gate proof), on purpose.
- **What I learned about the requirements:** the framing's DoD item 10 lists six gates (typecheck, lint, unit, E2E, coverage, dependency
  and secret scanning) but the roadmap spreads them over stages 2, 17 and 25, so until stage 25 "gates" means three of the six.
  Open question for Eden: should `format:check` and `build` also be CI gates? They pass today but are not named in any stage, so they were left out.
  A workflow alone does not block a merge; that needs branch protection (Eden, stage 18).
- **Commit before run:** `8356ad3`
- **Run type:** scheduled agent run

---

## 2026-12-01: Stage 1, scaffold (scheduled agent run)
- **Spec:** v1 (draft; not implemented in this stage)
- **Prompt:** [`docs/prompts/stage-1.md`](prompts/stage-1.md)
- **Asked the agent:** scaffold Vite + React + strict TypeScript, Vitest, fast-check, ESLint, Prettier, `.env.example`, `.gitignore` for secrets.
- **Plan:** config files at the root, a placeholder mobile-first shell, a smoke test of the shell (server render, no jsdom) and a toolchain test
  for fast-check; tests committed before the shell they check; `e2e` script left out until Playwright arrives in stage 17.
- **Result:** branch `stage-1-scaffold`, 7 atomic commits. Strict TS (with `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`),
  type-aware ESLint (`strictTypeChecked`), Prettier, Vitest + fast-check. 3 tests.
- **Gates:** `npm install`, `typecheck`, `lint` (0 warnings allowed), `test` (3/3), `format:check` and `build` all exit 0.
  Checked that the gates bite: a deliberate type error made `typecheck` exit 2, an `any` made `lint` exit 1 (both reverted, not committed);
  `git check-ignore` confirms `.env` and `.env.local` are ignored and `.env.example` is tracked. No CI yet (stage 2), so the PR is verified locally only.
- **What I learned about the requirements:** CLAUDE.md lists `npm run e2e`, but no stage before 17 provides Playwright; the command list
  describes the target state, not the current one. No spec change needed. Supabase secrets are not configured yet; nothing here needs them.
- **Commit before run:** `fe50c15`
- **Run type:** scheduled agent run

---

## 2026-12-01: Project start
- **Spec:** v1 (drafted)
- **Asked the agent:** nothing yet. Framing, context file and spec v1 written before the first run.
- **Result:** —
- **What I learned about the requirements:** —
- **Commit before run:** (hash)

---

<!-- Template
## YYYY-MM-DD: short title
- **Spec:** vN
- **Asked the agent:** ...
- **Result:** what it built, what broke, which gates passed or failed
- **What I learned about the requirements:** ... (→ spec vN+1?)
- **Commit before run:** (hash)
-->
