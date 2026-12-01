# CLAUDE.md — context for the coding agent

## Project
Pickup Teams: a mobile-first web app that splits pickup basketball players into balanced teams
and updates their ratings from game results. Read `docs/framing.md` first, then the current spec in `docs/spec/`.

## Stack
- TypeScript (strict), React and Vite
- Vitest for unit tests, fast-check for property-based tests
- localStorage for persistence (no backend at this stage)
- Deploy: Netlify

## Structure
```
src/domain/     pure logic (balancing, ratings). No React, no DOM, no storage.
src/services/   storage and other side effects
src/components/ reusable UI
src/screens/    pages
src/models/     shared TypeScript types
tests/          mirrors src/
docs/           framing, specs (one file per version), agent log
```

## Commands
- `npm run dev`: start the dev server
- `npm test`: run the tests
- `npm run typecheck`, `npm run lint`

## Rules for the agent
1. Implement only what the current spec says. If the spec is unclear or wrong, stop and say so; do not guess.
2. Domain code must be pure functions with tests. Write or update the tests in the same change.
3. Never weaken, skip or delete a test to make it pass. If a test looks wrong, explain why and stop.
4. Mobile first: design for 375px width; tap targets ≥ 44px.
5. Keep changes small, one concern per change, so each can be its own commit.
6. Do not add dependencies without saying why.

## Workflow
- One roadmap stage per branch (`stage-N-short-name`), merged into `main` through a pull request only after CI passes. Use merge commits, not squash, so each atomic commit stays in the history.
- Commit messages follow Conventional Commits (`feat:`, `fix:`, `test:`, `ci:`, `docs:`, `spec:`, `chore:`).
- Commit before every agent run.
- After each run, add an entry to `docs/agent-log.md`.
- When a run reveals a new requirement, write the next spec version (`spec-vN.md`) instead of editing the old one.
