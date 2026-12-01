# Roadmap

One stage about every 2 days. Stages marked **[agent]** are done by a scheduled agent run.
Stages marked **[Eden]** need a human decision or real-world use, and the agent waits for them.
Each stage is one or more small, honest commits plus an entry in `docs/agent-log.md`.

How Eden answers questions: open the file named in the stage (on GitHub, phone or desktop)
and write the answer under each question, then commit.

## Spiral turn 1: balanced split (spec v1)
- [ ] 1. [agent] Scaffold: Vite + React + strict TypeScript, Vitest, fast-check, ESLint; scripts `dev`, `test`, `typecheck`, `lint`; empty folder structure from CLAUDE.md.
- [ ] 2. [agent] Gate: GitHub Actions workflow running typecheck, lint and tests on push and pull request.
- [ ] 3. [agent] Gate proof: on a branch, break one test on purpose, confirm CI goes red, record the run link in the agent log, close the branch without merging.
- [ ] 4. [agent] Implement spec v1 in `src/domain/balance.ts`: tests first (acceptance table, brute-force reference, every-player-once property, determinism).
- [ ] 5. [agent] Review the result against spec v1 and write `docs/review/turn-1-questions.md`: every gap or ambiguity found, one question each.
- [ ] 6. [Eden] Answer the questions in `docs/review/turn-1-questions.md`.
- [ ] 7. [agent] Write `docs/spec/spec-v2.md` from Eden's answers (expected scope: rating updates, persistence, first screens). Mark v1 as superseded.

## Spiral turn 2: ratings, persistence, UI (spec v2)
- [ ] 8. [agent] Rating update (Elo-style, zero-sum) in `src/domain/rating.ts` with tests.
- [ ] 9. [agent] Storage service over localStorage in `src/services/` with tests.
- [ ] 10. [agent] Players screen: add, edit and mark players present; mobile-first at 375px.
- [ ] 11. [agent] Teams screen: show the split and the waiting list, record the result, update ratings.
- [ ] 12. [Eden] Connect the repo to Netlify (or Vercel) so `main` deploys automatically; put the URL in the README.
- [ ] 13. [Eden] Use the app on your phone in a real (or simulated) pickup game. Write what was missing or annoying in `docs/review/turn-2-feedback.md`.
- [ ] 14. [agent] Write `docs/spec/spec-v3.md` from that feedback. Mark v2 as superseded.

## Spiral turn 3: real-use requirements (spec v3)
- [ ] 15. [agent] Implement spec v3, first part (expected: players who must or must not be together), tests first.
- [ ] 16. [agent] Implement spec v3, second part (expected: late arrivals, "winner stays", waiting-list rotation), tests first.
- [ ] 17. [agent] Review against spec v3; write `docs/review/turn-3-questions.md` if anything is open.
- [ ] 18. [Eden] Answer turn-3 questions (or write "none").

## Hardening and final state
- [ ] 19. [agent] Performance gate: benchmark test, 15 players split in under 200 ms.
- [ ] 20. [agent] Security and audit pass: input validation, `npm audit` in CI, `docs/audit.md` with findings.
- [ ] 21. [agent] Traceability: a table in the README mapping each definition-of-done item to its test or check.
- [ ] 22. [agent] Final cleanup: README, all gates green, no open TODOs, `main` ready to merge.
- [ ] 23. [Eden] Final read-through before the deadline; confirm the deadline with the lecturer.
