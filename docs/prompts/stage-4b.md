# Stage 4b prompt: reverse interview on framing v2 / spec v2

Filled-in copy of `task-template.md` for roadmap stage 4b (scheduled agent run, 2026-12-09).
The interview itself uses [`reverse-interview.md`](reverse-interview.md) (Chapter 6, Prompt 6.1) with spec v2 as the draft.

```
Run the turn-1 reverse interview on spec v2 and write the questions to docs/review/turn-1-questions.md.
Intent. Spiral turn 1 needs Eden's answers before spec v2.1 is written (roadmap stage 6). Earlier runs
  (stages 4–15 on 2026-12-05) already built much of spec v2 and recorded the gaps they filled by assumption
  in docs/agent-log.md. The interview must surface what spec v2 still leaves open, so the next spec version is
  decided by Eden rather than by whatever an agent guessed. No code is written in this stage.
Specification.
• Apply docs/prompts/reverse-interview.md to docs/spec/spec-v2.md (with framing-v2 as context).
• At most ten questions, most consequential first. Each one: the question, why it matters (which spec
  criterion / DoD item it blocks), and what an implementer would most likely assume if it were not asked.
• Where a merged stage already acted on an assumption, say so and name the file, so Eden's answer can be
  checked against existing code in the next stage.
• Leave an "Answer:" line under each question for Eden; answers are given by editing the file on GitHub.
• Process observations that are not spec questions go in a separate section and do not count toward the ten.
Context. CLAUDE.md, docs/framing-v2.md, docs/spec/spec-v2.md, docs/spec/spec-v1.md, docs/roadmap.md (stages 4b, 5, 6),
  docs/agent-log.md ("What I learned about the requirements" lines), docs/lessons-learned.md, src/db/schema.ts,
  src/lib/reservationAccess.ts, src/lib/gameAccess.ts, src/domain/rating.ts, src/components/stitch/PickupGameView.tsx.
Tools and permissions. Read the whole repo; run npm scripts (install, typecheck, lint, test, format:check);
  git on branch stage-4b-reverse-interview; push; open and merge a PR with a merge commit after green CI.
  May not: write or edit spec files (spec v2.1 is stage 6, after the answers), change code, tests, schema or CI,
  answer the questions on Eden's behalf, add dependencies.
Limits. docs/review/turn-1-questions.md (new), docs/prompts/stage-4b.md, docs/agent-log.md,
  docs/lessons-learned.md, docs/roadmap.md (tick 4b only).
Return your plan before writing any code. State what you are assuming that
you cannot verify, and stop where the files are silent. Do not write code yet.
```

## Plan returned (agent, before writing)
1. Read spec v2 criteria §2.1–2.5 and its eight listed assumptions; cross-check each against what is on `main`
   (schema, access helpers, rating domain, pickup UI) and against the agent-log "learned" lines.
2. Rank open points by consequence: data-model decisions that change tables or authorization rank above
   UI or integration defaults, because they are the expensive ones to reverse after stage 12 migrations.
3. Write ten questions with the default assumption and the existing code that already depends on it.
4. Record process observations (roadmap numbering drift, stack mismatch in the scheduled task prompt) separately.
5. Gates: docs-only, but run `npm ci`, typecheck, lint, test and `format:check` so the PR proves nothing regressed.

## Assumptions the agent could not verify
- The 2026-12-05 coordinator runs were Eden-directed (their log entries say "Project coordinator assignment"); their
  silent decisions are treated as assumptions to confirm, not as approved spec.
- Roadmap stage 5 (Eden answers) is already past its "by" date (Dec 6); the questions are still useful because
  spec v2.1 has not been written.
