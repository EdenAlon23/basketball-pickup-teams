# Basketball Pickup Teams (hybrid facility + pickup)

[![CI](https://github.com/EdenAlon23/basketball-pickup-teams/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/EdenAlon23/basketball-pickup-teams/actions/workflows/ci.yml)

Facility operations for basketball courts (groups, individuals, calendar, availability/conflicts) plus pickup teams: balanced splits, leaderboard, and NBA-app-style per-game personal stats — from your phone.

**Stack (locked):** Vercel (site + API), Neon Postgres (SQL migrations; Drizzle or Prisma), Clerk (staff vs customer), Vitest, fast-check, Playwright. Integrations: Google Calendar, weather, Maps/Places, Twilio SMS, Resend or SendGrid. No Stripe. Render Pro optional later only.

Individual project for the Agentic Software Engineering course (HIT).

- Current framing: [`docs/framing-v2.md`](docs/framing-v2.md) (v1 history: [`docs/framing.md`](docs/framing.md))
- Specs: [`docs/spec/spec-v2.md`](docs/spec/spec-v2.md) (product), [`docs/spec/spec-v1.md`](docs/spec/spec-v1.md) (balance domain)
- Work log with the agent: [`docs/agent-log.md`](docs/agent-log.md)
- Agent context: [`CLAUDE.md`](CLAUDE.md)
- Roadmap: [`docs/roadmap.md`](docs/roadmap.md)

## Status
Spiral turn 1: hybrid framing v2 + spec v2 drafted (stage 3); scaffold + CI in place (stages 1–2); domain logic and Neon/Clerk not started.

## Develop
Node 22. `npm install`, then `npm run dev` · `npm test` · `npm run typecheck` · `npm run lint` · `npm run build`.
Copy `.env.example` to `.env.local` for local secrets (never commit it). Env names will track Clerk/Neon/Vercel as those stages land.
