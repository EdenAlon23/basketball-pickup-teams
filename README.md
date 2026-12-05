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
Spiral turn 1: hybrid framing v2 + spec v2; Next.js + Neon/Drizzle + Clerk + facility calendar on `main`; FAQ assistant (`/assistant`, Resend escalation) on `stage-8-faq-assistant`.

## Develop
Node 22. `npm install`, then:

- `npm run dev` — Next.js app (`http://localhost:3000`)
- `npm test` · `npm run typecheck` · `npm run lint` · `npm run build`
- `npm run db:generate` / `npm run db:migrate` — Drizzle SQL migrations against Neon

Copy [`.env.example`](.env.example) to `.env.local` and fill:

| Variable | Where to get it | Required for |
|---|---|---|
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk Dashboard → API keys | `dev` / `build` / signed-in UI |
| `CLERK_SECRET_KEY` | Clerk Dashboard → API keys | middleware / server auth |
| `DATABASE_URL` | Neon Console → connection string | migrations and DB-backed routes |
| `RESEND_API_KEY` | Resend → API keys | FAQ assistant email (`POST /api/assistant/ask`) |
| `RESEND_FROM_EMAIL` | Resend verified sender | same |
| `ASSISTANT_INBOX_EMAIL` | defaults to `edenalon05@gmail.com` | escalation inbox override |

Never commit `.env.local`. Set the same names in the Vercel project env for deploy. FAQ search works without Resend; sending “Ask more” needs the Resend secrets above.
