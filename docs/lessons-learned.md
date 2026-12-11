# Lessons learned

Things that surprised us while working with the agent, and the rule we took from each.
Newest first. Each entry: date, what happened, the rule now in force (and where it lives).

---

## 2026-12-11: A physical spec finds bugs a behavioural spec cannot
- **What happened:** spec v2.1 already said "zero-sum, append-only ratings", and the code passed its unit tests. Only when spec v3 had to name the transaction boundary of each route did it show that the result route writes ratings in several separate HTTP calls with no transaction, so a double-submitted result can be applied twice.
- **Rule:** every spec that names a write route also names its atomicity (which rows change together, what happens on a concurrent duplicate), and the route stage gets a concurrency test for it (`docs/spec/spec-v3.md` §5.1, criterion 3.11).

---

## 2026-12-10: Accepting all defaults still changes code
- **What happened:** Eden answered the whole turn-1 interview with "Accept the default". It looked like a no-op, but one default (display in `Asia/Jerusalem`) contradicted merged code, and four others name tables and routes that do not exist yet.
- **Rule:** an accepted default is a requirement, not a confirmation of the code. Each answer is checked against `main` and gets an explicit status and owning stage in the new spec version (`docs/spec/spec-v2.1.md` §1).

---

## 2026-12-10: A red check is not a blocked merge
- **What happened:** the gate-proof PR (#16) failed CI at the Unit tests step as intended, yet GitHub showed it as `mergeable_state: unstable` — mergeable with a warning — because `main` has no branch protection.
- **Rule:** prove a gate on both sides: the check must go red *and* the PR must become `blocked`. Re-run the gate proof after branch protection (roadmap stage 20) and expect `blocked` (`docs/agent-log.md`, stage 7).

---

## 2026-12-09: Running ahead of the spec turns assumptions into code
- **What happened:** the turn-1 reverse interview ran after nine implementation runs had merged. Most of its ten questions were already answered silently in code (organizer = reservation creator, ±1 rating, UTC calendar display, client-side attendance), and one of those silent answers is a security gap: the result route accepts team sides from the client, which spec §2.3.9 rules out.
- **Rule:** an agent decision the spec does not make is an open question, even after it merges. Each such decision goes into the next reverse interview with the file that depends on it, and code that disagrees with the answers is changed in the stage that writes the new spec version (`docs/review/turn-1-questions.md`, roadmap stage 6).

---

## 2026-12-05: Phone-width shell leaves empty desktop gutters
- **What happened:** Stage-14 Stitch shipped a centered `--st-shell: 26.5rem` column with a fixed bottom nav. On wide monitors that reads as a phone floating in empty side bars, even though the visual language was correct.
- **Rule:** keep the mobile shell below 1024px; at desktop breakpoints widen the shell (~72rem), move primary nav to a sticky side rail, and expand grids (courts/tiles/rentals) in the same token system — do not invent a second brand surface (`app/stitch.css`, `src/components/stitch/AppShell.tsx`).

## 2026-12-05: Stitch “Staff Mode” is a role chrome, not a second auth system
- **What happened:** Google Stitch mockups show Player vs Facility Staff on sign-in and a Staff Mode control on rentals. Implementing those as fake passwords or alternate auth would fight Clerk + Neon `profiles.role`.
- **Rule:** keep real Clerk SignIn/SignUp; treat Player/Staff UI as intent chrome and gate staff screens with `/api/me` + `requireStaffProfile`; use local/demo state only for facility toggles and invites when APIs are thin (`src/components/stitch/*`).

## 2026-12-05: E2E smoke can stub Clerk without inventing paid test seats
- **What happened:** Calendar and leaderboard pages redirect when `auth()` has no `userId`. CI has only Clerk placeholder keys, so a real Playwright session against Clerk would need a live test instance.
- **Rule:** for secret-free smoke, allow an explicit `E2E_AUTH_BYPASS` / `NEXT_PUBLIC_E2E_AUTH_BYPASS` (CI/local only) plus Playwright `page.route` mocks for `/api/*`; never set those flags on Vercel; document the local build+e2e commands in the README (`src/lib/e2eAuth.ts`, `e2e/`, `.github/workflows/ci.yml`).

## 2026-12-05: Integration adapters should degrade without secrets
- **What happened:** Spec v2 requires Google Calendar, weather, Maps, and Twilio, but CI and most local runs have none of those keys. Hard-failing the calendar UI would break the facility slice.
- **Rule:** every integration service returns a typed `NOT_CONFIGURED` (API → 503) when env is incomplete; Open-Meteo is preferred for weather because it needs only facility lat/lng; UI shows a muted advisory note instead of blocking bookings (`.env.example`, `src/services/*`, calendar banners).

## 2026-12-05: Integer ratings + clamps break exact zero-sum
- **What happened:** Spec v2 asks for zero-sum rating updates on a 1–10 integer scale. Equal team sizes preserve the sum when every player is away from the edges, but clamping at 1 or 10 makes the applied deltas non-zero-sum.
- **Rule:** document clamp behavior in the domain module and PR; persist append-only `rating_history` of *applied* deltas so audits stay honest even when the theoretical transfer was truncated (`src/domain/rating.ts`).

## 2026-12-05: Drizzle generate needs a baseline snapshot
- **What happened:** `drizzle-kit generate` for the facility tables re-emitted `CREATE TYPE user_role` and `CREATE TABLE profiles` inside `0001_*.sql` because `drizzle/meta` had a journal entry for `0000` but no snapshot for kit to diff against.
- **Rule:** after the first migration, keep Drizzle meta snapshots in sync; when generate is wrong, edit the new SQL to be additive-only before commit (never recreate already-applied objects). Prefer generating against a real prior snapshot when available (`drizzle/`, agent-log stage 6).

## 2026-12-05: Scaffold CI needs fake Clerk/Neon env
- **What happened:** After wiring `@clerk/nextjs` middleware and `ClerkProvider`, `next build` / typecheck expect `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` even when no live Clerk project exists yet.
- **Rule:** CI and local “compile-only” paths use documented placeholder env values (never real secrets); real keys stay in `.env.local` / Vercel / GitHub secrets (`.github/workflows/ci.yml`, `.env.example`).

## 2026-12-05: Locked product can invert framing “out of scope”
- **What happened:** framing v1 listed court booking/renting and live in-game stats as out of scope, and the stack was Supabase + Netlify/Vercel free tier. Eden’s locked preferences require a **hybrid** facility-ops core (courts, calendar, availability/conflicts) plus pickup leaderboard and NBA-app-style personal stats, on **Vercel + Neon + Clerk**, with named external APIs and no Stripe.
- **Rule:** when product intent locks differently from an older framing, add a **new framing/spec version** and point CLAUDE/roadmap at it; never silently rewrite v1 into the new truth. Treat old “out of scope” as historical until a new version supersedes it (`docs/framing-v2.md`, `docs/spec/spec-v2.md`, `CLAUDE.md`).

## 2026-12-03: A green workflow is not yet a gate
- **What happened:** CI went green on the first push, but nothing stops a merge while it is red or still running:
  GitHub only enforces that with branch protection, which is a manual settings change (roadmap stage 18), and a gate that has
  never been seen red is unproven (stage 6).
- **Rule:** a gate counts only when (1) it has been seen failing on a real break and (2) `main` is protected so a red check blocks the merge.
  Until both are done, the agent checks the run's step results itself before merging (`docs/agent-log.md`, stage 2).

## 2026-12-01: "Newest version" is not always installable
- **What happened:** the newest TypeScript (7.0) is outside the peer range of typescript-eslint (<6.1), so a straight
  "latest everything" install would have produced a lint gate that runs on an unsupported compiler.
- **Rule:** check peer ranges before pinning toolchain versions; pin the compiler to the newest version every gate tool supports
  and say why in the commit message (`package.json`, commit `chore: add package.json ...`).

## 2026-12-01: Requirements grew before any code
- **What happened:** after reading the course rules, the product scope grew from a single-phone tool with localStorage
  to a multi-user app with a database, auth and an API.
- **Rule:** framing and spec changes are made in documents and committed before any agent run, so the agent never builds on an outdated frame.
