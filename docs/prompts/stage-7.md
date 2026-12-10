# Stage 7 prompt: gate proof

Filled-in copy of `task-template.md` for roadmap stage 7 (scheduled agent run, 2026-12-10).
Stage 5 (Eden's turn-1 answers) is still open, so stage 6 (spec v2.1, which depends on it) is skipped;
stage 7 does not depend on stage 5 and its date (Dec 6) has come.

```
Prove that the CI gate turns red on a real failure.
Intent. The CI workflow has only ever been seen green (lessons-learned 2026-12-03). A gate that has never
  failed is unproven; the course grades verification gates that catch real failures.
Specification.
• On branch stage-7-gate-proof, change one assertion so it contradicts spec v1 (the 10..1 acceptance case
  expects ratingDiff 1; the broken test expects 2). Nothing else changes.
• Confirm locally that the test fails (exit code ≠ 0).
• Push, open a PR, wait for CI, confirm the "Typecheck, lint, unit tests" job is red at the Unit tests step.
• Record the PR and run links; close the PR without merging. main never receives the broken test.
Context. .github/workflows/ci.yml, tests/domain/balance.test.ts, docs/spec/spec-v1.md (criterion 2),
  docs/lessons-learned.md (2026-12-03), docs/roadmap.md (stages 7, 20).
Tools and permissions. git, npm scripts, gh api (open/comment/close PR, read check runs). May not: merge the
  gate-proof PR, change CI config, change branch protection, touch application code.
Limits. tests/domain/balance.test.ts on the gate-proof branch only; docs/prompts/stage-7.md, docs/agent-log.md,
  docs/lessons-learned.md, docs/roadmap.md (tick 7) on branch stage-7-log.
Return your plan before writing any code. State what you are assuming that
you cannot verify, and stop where the files are silent. Do not write code yet.
```

## Plan returned (agent, before writing)
1. Break the 10..1 acceptance assertion (1 → 2); run the file locally and expect exit 1.
2. Commit with an honest `test:` message saying it is deliberate; push; open PR "do not merge".
3. Poll the check runs until complete; read the job's step results to confirm the failure is at Unit tests, not
   an unrelated install or typecheck error.
4. Comment the run link on the PR and close it unmerged.
5. Log the run on a separate branch and merge that through a green PR.

## Assumptions the agent could not verify
- Branch protection on `main` is not configured yet (roadmap stage 20 is Eden's). The PR's `mergeable_state`
  is used as evidence of whether the red check would actually block a merge.
