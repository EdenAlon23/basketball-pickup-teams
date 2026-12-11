# Roadmap

Aligned to the course schedule: each stage starts no earlier than its date, so the project follows the same steps
in the same weeks as the class. Product complete by **Jan 5, 2027**; presentations on **Jan 12, 2027**.

Product frame (locked): **hybrid** facility ops + pickup teams — see [`framing-v2.md`](framing-v2.md), [`spec/spec-v2.md`](spec/spec-v2.md) and its turn-1 amendment [`spec/spec-v2.1.md`](spec/spec-v2.1.md).
Stack (locked): **Vercel** (site + API), **Neon** Postgres (migrations; Drizzle or Prisma), **Clerk** (staff vs customer).
Integrations: Google Calendar, weather, Maps/Places, Twilio SMS, Resend or SendGrid. No Stripe.
Assistant: FAQ + email to `edenalon05@gmail.com`. Render Pro optional later only.

- **[agent]** stages are done by the scheduled agent run, one per day, on a branch merged through a PR with green CI.
- **[Eden]** stages need a human decision or real use; the agent waits for them and sends a reminder.
- Eden answers by editing the named file on GitHub (phone or desktop) and committing.

## Turn 1 · Module 10, specifications and the spiral (lesson 6, Dec 1)
- [x] 1. [agent] from Dec 1. Scaffold: Vite + React + strict TS, Vitest, fast-check, ESLint, Prettier, `.env.example`, `.gitignore` for secrets.
- [x] 2. [agent] from Dec 2. Gate: GitHub Actions running typecheck, lint and tests on every push and PR.
- [x] 3. [agent] from Dec 5. **Hybrid pivot (docs):** `docs/framing-v2.md`, `docs/spec/spec-v2.md`, update `CLAUDE.md` + this roadmap; prompt + agent-log. (Former stage 3 reverse-interview on pickup-only v1 is superseded; re-open questions against v2 next.)
- [x] 4. [agent] from Dec 5. **Stack scaffold (hybrid MVP):** migrate Vite → Next.js App Router; Neon + Drizzle first migration (`profiles` / Clerk roles); Clerk wiring + `.env.example`; CI still green. Branch `stage-4-stack-scaffold`. (Course reverse-interview on v2 moved to 4b.)
- [x] 4b. [agent] from Dec 5. Reverse interview on framing v2 / spec v2 (`docs/prompts/reverse-interview.md`) → `docs/review/turn-1-questions.md`.
- [x] 5. [Eden] by Dec 6. Answer `docs/review/turn-1-questions.md` (confirm assumptions in spec v2: weather provider, organizer-as-customer; ORM/Next choices now landed as Drizzle + Next).
- [x] 6. [agent] from Dec 6. Write `docs/spec/spec-v2.1.md` from the answers (approved hybrid product slice), then implement `src/domain/balance.ts` from spec v1 criteria, tests first.
- [x] 7. [agent] from Dec 6. Gate proof: break one test on a branch, open a PR, confirm CI is red, record the link, close without merging.
- [x] 8. [agent] from Dec 7. Draft `docs/spec/spec-v3.md`: Neon schema (courts, parties, calendar, attendance, games, ratings, player_game_stats), Clerk role model, Vercel API routes, screens.

## Turn 2 · Module 11, context engineering (lesson 7, Dec 8)
- [ ] 9. [agent] from Dec 8. Context engineering: per-directory `CLAUDE.md` for `src/domain`, db/migrations, `tests/`; review the root file for contradictions; least-privilege agent settings.
- [ ] 10. [agent] from Dec 8. Reverse interview on spec v3 → `docs/review/turn-2-questions.md`.
- [ ] 11. [Eden] by Dec 9. Answer turn-2 questions. Create Neon project + Clerk application; add URL/keys as GitHub Actions secrets and Vercel env (never in the repo).
- [ ] 12. [agent] from Dec 9. Database: SQL migrations for profiles/roles, courts, groups/individuals, reservations/sessions, attendance, games, rating history, player_game_stats; server-side access rules; migration tests.
- [ ] 13. [agent] from Dec 10. API routes: `split-teams`, `record-result` (server-side ratings, zero-sum), calendar conflict checks; tests; `docs/api.md`.
- [ ] 14. [agent] from Dec 11. Design system (`docs/design.md`): tokens, typography, base components.
- [ ] 15. [agent] from Dec 12. App screens on the Next/Clerk scaffold: staff calendar/courts, customer group + session attendance, teams, record result + box score, leaderboard (Vite → Next already done in stage 4).
- [ ] 16. [Eden] by Dec 14. Confirm Vercel project linked to the repo; put the live URL in the README.

## Turn 2 hardening · Modules 12–13, safety and verification (lesson 8, Dec 15)
- [ ] 17. [agent] from Dec 15. Integrations: Google Calendar, weather, Maps/Places, Twilio SMS, Resend or SendGrid — mocked tests + documented live smoke; assistant FAQ + email escalation to `edenalon05@gmail.com`.
- [ ] 18. [agent] from Dec 15. Safety and recovery: `docs/recovery.md` (rollback deploy, migration, bad merge); migration rollback tested.
- [ ] 19. [agent] from Dec 15. Verification: Playwright E2E of staff + pickup main flows at 375px in CI; domain coverage threshold (≥ 90%) in CI.
- [ ] 20. [Eden] by Dec 16. GitHub → Settings → Branches: protect `main`, require CI checks before merge ("no gate, no merge").
- [ ] 21. [Eden] by Dec 19. Use the app for a real court day / pickup; write what was missing or annoying in `docs/review/turn-2-feedback.md`.

## Turn 3 · Modules 14–15, multi-agent work (lesson 9, Dec 22)
- [ ] 22. [agent] from Dec 20. Write `docs/spec/spec-v4.md` from the feedback, then reverse interview → `docs/review/turn-3-questions.md`.
- [ ] 23. [Eden] by Dec 22. Answer turn-3 questions.
- [ ] 24. [agent] from Dec 22. Implement spec v4 with a multi-agent workflow (implementer + independent reviewer); document decomposition in `docs/decisions/`.
- [ ] 25. [agent] from Dec 23. PWA: installable; offline-friendly attendance or schedule view; polish leaderboard and personal stats history.

## Review and security · Modules 16–17 (lesson 10, Dec 29)
- [ ] 26. [agent] from Dec 29. Merge-Readiness Pack: PR template checklist; full review in `docs/review/merge-readiness.md`; fix findings.
- [ ] 27. [agent] from Dec 30. Security: OWASP + agentic risks, authZ re-test, `npm audit` and secret scanning in CI, security headers; `docs/audit.md`.
- [ ] 28. [agent] from Dec 31. Accessibility (axe in E2E) and performance (benchmark, Lighthouse budgets in CI).

## Market · Modules 18–19 (lesson 11, Jan 5)
- [ ] 29. [agent] from Jan 2. ADRs in `docs/decisions/`; README for a human engineer with live URL, architecture diagram, and a table mapping each framing-v2 DoD item to its test.
- [ ] 30. [agent] from Jan 5. Business pitch `docs/pitch.md`: hybrid facility + pickup, target users, market, model **without** requiring payments in the demo (payments remain future), hosting economics, competitors, go-to-market.
- [ ] 31. [Eden] by Jan 9. Final read-through on the phone; prepare the Jan 12 presentation; confirm the deadline with the lecturer.

## Explicitly deferred
- Stripe / payments
- Render Pro as required runtime (optional worker only if a later spec justifies it)
