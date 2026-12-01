# Agent log

One entry per agent run. Write it right after the run, not later.

---

## 2026-12-01: Stage 1, scaffold (scheduled agent run)
- **Spec:** v1 (draft; not implemented in this stage)
- **Prompt:** [`docs/prompts/stage-1.md`](prompts/stage-1.md)
- **Asked the agent:** scaffold Vite + React + strict TypeScript, Vitest, fast-check, ESLint, Prettier, `.env.example`, `.gitignore` for secrets.
- **Plan:** config files at the root, a placeholder mobile-first shell, a smoke test of the shell (server render, no jsdom) and a toolchain test
  for fast-check; tests committed before the shell they check; `e2e` script left out until Playwright arrives in stage 17.
- **Result:** branch `stage-1-scaffold`, 7 atomic commits. Strict TS (with `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`),
  type-aware ESLint (`strictTypeChecked`), Prettier, Vitest + fast-check. 3 tests.
- **Gates:** `npm install`, `typecheck`, `lint` (0 warnings allowed), `test` (3/3), `format:check` and `build` all exit 0.
  Checked that the gates bite: a deliberate type error made `typecheck` exit 2, an `any` made `lint` exit 1 (both reverted, not committed);
  `git check-ignore` confirms `.env` and `.env.local` are ignored and `.env.example` is tracked. No CI yet (stage 2), so the PR is verified locally only.
- **What I learned about the requirements:** CLAUDE.md lists `npm run e2e`, but no stage before 17 provides Playwright; the command list
  describes the target state, not the current one. No spec change needed. Supabase secrets are not configured yet; nothing here needs them.
- **Commit before run:** `fe50c15`
- **Run type:** scheduled agent run

---

## 2026-12-01: Project start
- **Spec:** v1 (drafted)
- **Asked the agent:** nothing yet. Framing, context file and spec v1 written before the first run.
- **Result:** —
- **What I learned about the requirements:** —
- **Commit before run:** (hash)

---

<!-- Template
## YYYY-MM-DD: short title
- **Spec:** vN
- **Asked the agent:** ...
- **Result:** what it built, what broke, which gates passed or failed
- **What I learned about the requirements:** ... (→ spec vN+1?)
- **Commit before run:** (hash)
-->
