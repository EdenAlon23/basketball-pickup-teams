# Basketball Pickup Teams (hybrid facility + pickup)

[![CI](https://github.com/EdenAlon23/basketball-pickup-teams/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/EdenAlon23/basketball-pickup-teams/actions/workflows/ci.yml)

Facility operations for basketball courts (groups, individuals, calendar, availability/conflicts) plus pickup teams: balanced splits, leaderboard, and NBA-app-style per-game personal stats — from your phone.

**Stack (locked):** Next.js on Vercel (site + API), Neon Postgres (Drizzle SQL migrations), Clerk (staff vs customer), Vitest, fast-check, Playwright. Integrations: Google Calendar, weather, Maps/Places, Twilio SMS, Resend or SendGrid. No Stripe. Render Pro optional later only.

Individual project for the Agentic Software Engineering course (HIT).

- Current framing: [`docs/framing-v2.md`](docs/framing-v2.md) (v1 history: [`docs/framing.md`](docs/framing.md))
- Specs: [`docs/spec/spec-v2.md`](docs/spec/spec-v2.md) (product), [`docs/spec/spec-v1.md`](docs/spec/spec-v1.md) (balance domain)
- Work log with the agent: [`docs/agent-log.md`](docs/agent-log.md)
- Agent context: [`CLAUDE.md`](CLAUDE.md)
- Roadmap: [`docs/roadmap.md`](docs/roadmap.md)

## Status
Hybrid MVP slices on `main` through integrations (PR #9). Polish: Playwright smoke at 375px, demo seed, Vercel deploy docs on `stage-10-polish-deploy`.

## Develop
Node 22. `npm install`, then:

- `npm run dev` — Next.js app (`http://localhost:3000`)
- `npm test` · `npm run typecheck` · `npm run lint` · `npm run build`
- `npm run e2e` — Playwright smoke at 375px (needs a prior `npm run build` with E2E bypass; see below)
- `npm run db:generate` / `npm run db:migrate` — Drizzle SQL migrations against Neon
- `npm run db:seed` — demo courts/groups/sample bookings ([`scripts/seed-demo.sql`](scripts/seed-demo.sql))

Copy [`.env.example`](.env.example) to `.env.local` and fill:

| Variable | Where to get it | Required for |
|---|---|---|
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk Dashboard → API keys | `dev` / `build` / signed-in UI |
| `CLERK_SECRET_KEY` | Clerk Dashboard → API keys | middleware / server auth |
| `DATABASE_URL` | Neon Console → connection string | migrations and DB-backed routes |
| `RESEND_API_KEY` | Resend → API keys | FAQ assistant email (`POST /api/assistant/ask`) |
| `RESEND_FROM_EMAIL` | Resend verified sender | same |
| `ASSISTANT_INBOX_EMAIL` | defaults to `edenalon05@gmail.com` | escalation inbox override |
| `FACILITY_LAT` / `FACILITY_LNG` | facility coordinates | `GET /api/weather` (Open-Meteo default) |
| `WEATHER_PROVIDER` / `OPENWEATHER_API_KEY` | `open-meteo` (default) or OpenWeather | optional OpenWeather path |
| `GOOGLE_CALENDAR_CLIENT_ID` / `_SECRET` / `_REFRESH_TOKEN` | Google Cloud OAuth + Calendar API | `POST /api/reservations/:id/calendar-sync` |
| `GOOGLE_CALENDAR_ID` | defaults to `primary` | calendar write target |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | Google Maps Embed API key | court map iframe embed (open links work without it) |
| `TWILIO_ACCOUNT_SID` / `TWILIO_AUTH_TOKEN` / `TWILIO_FROM_NUMBER` | Twilio console | `POST /api/reservations/:id/sms` |

Never commit `.env.local`. Set the same names in the Vercel project env for deploy. Booking UI works without integration secrets; sync/SMS/weather routes return **503** with `NOT_CONFIGURED` until the matching env vars are set.

### E2E without live Clerk/Neon
CI and local smoke use:

1. `E2E_AUTH_BYPASS=1` and `NEXT_PUBLIC_E2E_AUTH_BYPASS=1` so `/calendar` and `/leaderboard` render without a Clerk session (and ClerkProvider is skipped).
2. Playwright route mocks for `/api/*` so Neon is not required.
3. Placeholder Clerk/Neon env values (same as unit CI).

```bash
E2E_AUTH_BYPASS=1 NEXT_PUBLIC_E2E_AUTH_BYPASS=1 \
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_Y2ktcGxhY2Vob2xkZXItZm9yLWNpLW9ubHk \
  CLERK_SECRET_KEY=sk_test_Y2ktcGxhY2Vob2xkZXItZm9yLWNpLW9ubHk \
  DATABASE_URL=postgresql://ci:ci@127.0.0.1:5432/ci_placeholder \
  npm run build
npx playwright install chromium   # first time only
npm run e2e
```

**Never** set `E2E_AUTH_BYPASS` / `NEXT_PUBLIC_E2E_AUTH_BYPASS` on Vercel Production or Preview.

## Deploy (Vercel + Neon + Clerk)

`vercel.json` pins Next.js install/build commands. Framework detection is Next.js App Router.

1. **Vercel** — Project `basketball-pickup-teams` is linked to this GitHub repo (`main`). Open it in the Vercel dashboard for the team that owns the deploy.
2. **Neon (via Vercel Storage / Marketplace)** — Because the Neon org is Vercel-managed, create the database from the Vercel project **Storage** tab (or Integrations → Neon → connect to this project). Confirm `DATABASE_URL` (pooled) is set for Production + Preview. Then locally: `npm run db:migrate`, optionally `npm run db:seed` (or paste [`scripts/seed-demo.sql`](scripts/seed-demo.sql) in the Neon SQL Editor). Do not create a standalone Neon project expecting MCP `create_project` to attach it.
3. **Clerk** — Create an application → add `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` to Vercel (Production + Preview). In Clerk → Domains / Paths, allow your Vercel URL and set sign-in/up to `/sign-in` and `/sign-up` (already in `.env.example`). Authoritative staff/customer role lives in Neon `profiles.role` (default `customer`); promote staff with SQL after first sign-in.
4. **Env** — Minimum live deploy: Clerk keys + `DATABASE_URL`. Optional integrations (Resend, Maps, Twilio, Calendar, `FACILITY_LAT`/`FACILITY_LNG`) can be added later; those routes return **503** / `NOT_CONFIGURED` until set. Never set `E2E_AUTH_BYPASS` on Vercel.
5. **Post-deploy** — Redeploy Production after secrets land. Confirm `/` loads, sign-in works, `/calendar` and `/leaderboard` require a session, `/assistant` is public. Seed only demo/preview databases, not a shared production DB with real users unless intentional.

No paid add-ons are required for the course MVP (Vercel/Neon/Clerk free tiers + Open-Meteo).
