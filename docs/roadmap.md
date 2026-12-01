# Roadmap

Target: product complete by **early January 2027**; the rest of the semester (to end of January)
applies each new course module to the project.

Stages marked **[agent]** are done by a scheduled agent run (one stage per day in December).
Stages marked **[Eden]** need a human decision or real-world use, and the agent waits for them.
Every [agent] stage is done on its own branch and merged through a pull request after CI passes,
and adds an entry to `docs/agent-log.md`.

How Eden answers: open the file named in the stage (on GitHub, phone or desktop),
write the answer under each question, and commit.

## Spiral turn 1: balanced split (spec v1), Dec 1–7
- [ ] 1. [agent] Dec 1. Scaffold: Vite + React + strict TypeScript, Vitest, fast-check, ESLint, Prettier; scripts `dev`, `test`, `typecheck`, `lint`; folder structure from CLAUDE.md.
- [ ] 2. [agent] Dec 2. Gate: GitHub Actions running typecheck, lint and tests on every push and pull request.
- [ ] 3. [agent] Dec 3. Gate proof: on a branch, break one test on purpose, open a PR, confirm CI goes red, record the run link in the agent log, close the PR without merging.
- [ ] 4. [agent] Dec 4. Implement spec v1 in `src/domain/balance.ts`, tests first (acceptance table, brute-force reference, every-player-once property, determinism).
- [ ] 5. [agent] Dec 5. Review against spec v1; write `docs/review/turn-1-questions.md`, one question per gap or ambiguity.
- [ ] 6. [Eden] by Dec 6. Answer `docs/review/turn-1-questions.md`.
- [ ] 7. [agent] Dec 7. Write `docs/spec/spec-v2.md` from the answers. Mark v1 as superseded.

## Spiral turn 2: product core (spec v2), Dec 8–19
- [ ] 8. [agent] Design system: color tokens, typography, spacing, base components (Button, Card, Input), mobile-first, light and dark mode. Write `docs/design.md`.
- [ ] 9. [agent] Rating update (Elo-style, zero-sum) in `src/domain/rating.ts`, tests first.
- [ ] 10. [agent] Storage service over localStorage with a versioned schema and migration, with tests.
- [ ] 11. [agent] Players screen: add, edit and mark players present.
- [ ] 12. [agent] Teams screen: split, waiting list, record result, ratings update.
- [ ] 13. [agent] End-to-end tests (Playwright) of the main flow at 375px width, added to CI.
- [ ] 14. [Eden] by Dec 14. Connect the repo to Netlify or Vercel so `main` deploys automatically; put the URL in the README.
- [ ] 15. [agent] PWA: installable on the phone's home screen, works offline at the court.
- [ ] 16. [Eden] by Dec 18. Use the app on your phone in a real pickup game. Write what was missing or annoying in `docs/review/turn-2-feedback.md`.
- [ ] 17. [agent] Write `docs/spec/spec-v3.md` from that feedback. Mark v2 as superseded.

## Spiral turn 3: real-use requirements (spec v3), Dec 20–23
- [ ] 18. [agent] Implement spec v3, first part (expected: players who must or must not be together), tests first.
- [ ] 19. [agent] Implement spec v3, second part (expected: late arrivals, "winner stays", waiting-list rotation), tests first.
- [ ] 20. [agent] Review against spec v3; write `docs/review/turn-3-questions.md` if anything is open.
- [ ] 21. [Eden] by Dec 23. Answer turn-3 questions (or write "none").

## Hardening: professional finish, Dec 24 – Jan 3
- [ ] 22. [agent] Accessibility: automated axe checks in the E2E tests, keyboard and screen-reader labels, contrast.
- [ ] 23. [agent] Performance: benchmark test (15 players split in under 200 ms) and Lighthouse CI budgets in the pipeline.
- [ ] 24. [agent] Security: input validation, security headers (CSP), `npm audit` in CI, findings in `docs/audit.md`.
- [ ] 25. [agent] Coverage gate: domain code coverage at least 90%, enforced in CI.
- [ ] 26. [agent] UX polish: empty states, error states, confirmations for destructive actions, loading feedback.
- [ ] 27. [agent] Architecture decisions: `docs/decisions/` with a short record for each major choice (exhaustive search, Elo, localStorage, PWA).
- [ ] 28. [agent] Traceability: README table mapping each definition-of-done item to its test or check; final README.
- [ ] 29. [Eden] by Jan 3. Final read-through on the phone; confirm all gates are green and the deployed site works.

## Semester phase: apply each course module, Jan 4 – end of January
Weekly. Eden writes the module covered in class that week in `docs/review/module-notes.md`;
the agent applies that module's practice to this project (review, verification, security, multi-agent, and so on),
with a pull request and an agent-log entry. If no note is written that week, the agent does a general review pass.
