# Stage 2 prompt: CI gate

Filled-in copy of `task-template.md` for roadmap stage 2 (scheduled agent run, 2026-12-03).

```
Add a GitHub Actions workflow that runs typecheck, lint and unit tests on every push and every pull request.
Intent. From now on every change reaches `main` through a PR, and CLAUDE.md requires green CI before a merge.
  The gate must run the same commands a developer runs locally, on a clean machine, so a failure in CI means
  a real failure in the code, not in the setup. No product behaviour is built in this stage.
Specification.
• Workflow `.github/workflows/ci.yml`, triggered on `push` (all branches) and `pull_request`.
• One job on ubuntu-latest: checkout, Node from `.nvmrc` with the npm cache, `npm ci`, then
  `npm run typecheck`, `npm run lint`, `npm test`, each as its own named step so the failing gate is visible.
• Any non-zero exit fails the job (no `continue-on-error`, no `|| true`).
• Least privilege: `permissions: contents: read`; no secrets used (nothing in this stage needs Supabase).
• A newer push to the same branch or PR cancels the older run (concurrency group).
• README shows a CI status badge.
Context. CLAUDE.md (commands, quality rules 3 and 4 of "how to work"), package.json scripts, .nvmrc (Node 22),
  docs/framing.md definition of done item 10 (gates), docs/roadmap.md stages 2, 6 (gate proof), 17 (E2E + coverage), 25 (audit + secret scanning).
Tools and permissions. Read the whole repo; edit files; run npm scripts; git on branch stage-2-ci-gate; push; open and merge a PR.
  May not: add secrets, add E2E/coverage/audit steps (later stages), change application code or tests, add dependencies.
Limits. `.github/workflows/`, README badge and status line; docs/prompts, agent-log, lessons-learned, roadmap tick.
Return your plan before writing any code. State what you are assuming that
you cannot verify, and stop where the files are silent. Do not write code yet.
```

## Plan returned (agent, before code)
1. `.github/workflows/ci.yml`: `on: push` + `pull_request`; `permissions: contents: read`; concurrency group per ref with
   `cancel-in-progress: true`; job `gates` with steps checkout, setup-node (`node-version-file: .nvmrc`, `cache: npm`), `npm ci`,
   then Typecheck, Lint, Unit tests as separate steps; a 10-minute timeout so a hung run cannot hold the gate.
2. README: CI badge under the title; status line updated.
3. Verify locally with the exact step commands on a clean `npm ci`; then verify on GitHub that the workflow actually runs and is green
   on both the push and the PR before merging. The red case is proven in stage 6, as the roadmap says.

## Assumptions the agent could not verify
- `actions/checkout@v5` and `actions/setup-node@v5` are current majors (the run could not query those repos); pinned by major tag, not SHA.
- Branch protection ("CI must pass before merge") is Eden's stage 18; until then the gate is enforced by the workflow only, not by GitHub settings.
- `format:check` and `build` are not in the stage's list, so they are not added to CI here (noted as an open question in the log).
