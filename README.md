# Basketball Pickup Teams 🏀

[![CI](https://github.com/EdenAlon23/basketball-pickup-teams/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/EdenAlon23/basketball-pickup-teams/actions/workflows/ci.yml)

Organize recurring pickup basketball games: who's coming, balanced teams in seconds, and a shared record of results and ratings, from your phone.

Stack: React + TypeScript (PWA), Supabase (Postgres, Auth, Edge Functions API), Vitest, fast-check, Playwright.

Individual project for the Agentic Software Engineering course (HIT).

- Framing: [`docs/framing.md`](docs/framing.md)
- Current spec: [`docs/spec/`](docs/spec/)
- Work log with the agent: [`docs/agent-log.md`](docs/agent-log.md)
- Agent context: [`CLAUDE.md`](CLAUDE.md)
- Roadmap: [`docs/roadmap.md`](docs/roadmap.md)

## Status
Spiral turn 1: spec v1 written; project scaffold in place (stage 1); CI gate runs typecheck, lint and unit tests on every push and PR (stage 2); domain logic not started.

## Develop
Node 22. `npm install`, then `npm run dev` · `npm test` · `npm run typecheck` · `npm run lint` · `npm run build`.
Copy `.env.example` to `.env.local` for Supabase settings (never commit it).
