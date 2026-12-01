# Roadmap

Aligned to the course schedule: each stage starts no earlier than its date, so the project follows the same steps
in the same weeks as the class. Product complete by **Jan 5, 2027**; presentations on **Jan 12, 2027**.

- **[agent]** stages are done by the scheduled agent run, one per day, on a branch merged through a PR with green CI.
- **[Eden]** stages need a human decision or real use; the agent waits for them and sends a reminder.
- Eden answers by editing the named file on GitHub (phone or desktop) and committing.

## Turn 1 · Module 10, specifications and the spiral (lesson 6, Dec 1)
- [ ] 1. [agent] from Dec 1. Scaffold: Vite + React + strict TS, Vitest, fast-check, ESLint, Prettier, `.env.example`, `.gitignore` for secrets.
- [ ] 2. [agent] from Dec 2. Gate: GitHub Actions running typecheck, lint and tests on every push and PR.
- [ ] 3. [agent] from Dec 3. Reverse interview on spec v1 (`docs/prompts/reverse-interview.md`) → `docs/review/turn-1-questions.md`.
- [ ] 4. [Eden] by Dec 5. Answer `docs/review/turn-1-questions.md`.
- [ ] 5. [agent] from Dec 4. Write `docs/spec/spec-v1.1.md` from the answers (approved v1), then implement `src/domain/balance.ts`, tests first.
- [ ] 6. [agent] from Dec 5. Gate proof: break one test on a branch, open a PR, confirm CI is red, record the link, close without merging.
- [ ] 7. [agent] from Dec 6. Draft `docs/spec/spec-v2.md`: database schema, auth, API endpoints, screens (from the framing's definition of done).

## Turn 2 · Module 11, context engineering (lesson 7, Dec 8)
- [ ] 8. [agent] from Dec 8. Context engineering: per-directory `CLAUDE.md` for `src/domain`, `supabase/`, `tests/`; review the root file for contradictions; Claude Code permissions in `.claude/settings.json` (least privilege).
- [ ] 9. [agent] from Dec 8. Reverse interview on spec v2 → `docs/review/turn-2-questions.md`.
- [ ] 10. [Eden] by Dec 9. Answer turn-2 questions. Create a free Supabase project and add its URL and anon key as GitHub Actions secrets and in the deploy settings (never in the repo).
- [ ] 11. [agent] from Dec 9. Database: migrations for groups, members, players, game sessions, attendance, games, rating history; row-level security on every table; RLS tests.
- [ ] 12. [agent] from Dec 10. API: Edge Functions `split-teams` and `record-result` (server-side ratings, zero-sum Elo), with tests; `docs/api.md`.
- [ ] 13. [agent] from Dec 11. Design system (`docs/design.md`): tokens, typography, base components, light and dark mode.
- [ ] 14. [agent] from Dec 12. Screens: sign-in, group, game session with attendance, teams, record result.
- [ ] 15. [Eden] by Dec 14. Connect the repo to Netlify or Vercel; put the live URL in the README.

## Turn 2 hardening · Modules 12–13, safety and verification (lesson 8, Dec 15)
- [ ] 16. [agent] from Dec 15. Safety and recovery: `docs/recovery.md` (how to roll back a deploy, a migration, a bad merge); migration rollback tested.
- [ ] 17. [agent] from Dec 15. Verification: Playwright E2E of the main flow at 375px in CI, coverage threshold (domain ≥ 90%) in CI.
- [ ] 18. [Eden] by Dec 16. GitHub → Settings → Branches: protect `main`, require the CI checks to pass before merge ("no gate, no merge").
- [ ] 19. [Eden] by Dec 19. Use the app in a real pickup game; write what was missing or annoying in `docs/review/turn-2-feedback.md`.

## Turn 3 · Modules 14–15, multi-agent work (lesson 9, Dec 22)
- [ ] 20. [agent] from Dec 20. Write `docs/spec/spec-v3.md` from the feedback, then reverse interview → `docs/review/turn-3-questions.md`.
- [ ] 21. [Eden] by Dec 22. Answer turn-3 questions.
- [ ] 22. [agent] from Dec 22. Implement spec v3 with a multi-agent workflow (implementer agent + independent reviewer agent); document the decomposition and whether the extra cost was justified in `docs/decisions/`.
- [ ] 23. [agent] from Dec 23. PWA: installable, offline attendance view; leaderboard and rating history screens.

## Review and security · Modules 16–17 (lesson 10, Dec 29)
- [ ] 24. [agent] from Dec 29. Merge-Readiness Pack: PR template with the pack's checklist; a full review of the codebase against it in `docs/review/merge-readiness.md`; fix findings.
- [ ] 25. [agent] from Dec 30. Security: OWASP review including agentic risks (prompt injection into the agent through repo content, least privilege, audit trail), RLS re-test, `npm audit` and secret scanning in CI, security headers; `docs/audit.md`.
- [ ] 26. [agent] from Dec 31. Accessibility (axe in E2E) and performance (benchmark, Lighthouse budgets in CI).

## Market · Modules 18–19 (lesson 11, Jan 5)
- [ ] 27. [agent] from Jan 2. Architecture decision records in `docs/decisions/`; README for a human engineer with live URL, architecture diagram and a table mapping each definition-of-done item to its test.
- [ ] 28. [agent] from Jan 5. Business pitch `docs/pitch.md`: problem, target users, market, business model (free for players; paid tier for organizers, leagues and community centers), unit economics of hosting, competitors, go-to-market.
- [ ] 29. [Eden] by Jan 9. Final read-through on the phone; prepare the Jan 12 presentation (deck from the pitch and the trail); confirm the deadline with the lecturer.
