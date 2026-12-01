# Stage 1 prompt: scaffold

Filled-in copy of `task-template.md` for roadmap stage 1 (scheduled agent run, 2026-12-01).

```
Scaffold the project: Vite + React + strict TypeScript, Vitest, fast-check, ESLint, Prettier, .env.example, .gitignore for secrets.
Intent. Every later stage (balance algorithm, CI gate, database, API, screens) needs a working toolchain
  with the four commands from CLAUDE.md, so that each definition-of-done item can map to an automated check.
  No product behaviour is built in this stage.
Specification.
• `npm install` then `npm run typecheck`, `npm run lint`, `npm test` and `npm run build` all exit 0 on a clean clone.
• TypeScript strict mode on (plus noUncheckedIndexedAccess, exactOptionalPropertyTypes), no emit from tsc.
• Vitest runs tests under `tests/` (mirrors `src/`); fast-check installed for the property tests of stage 5.
• ESLint flat config with typescript-eslint (type-aware) and React hooks rules; Prettier for formatting, ESLint does not fight it.
• `.env.example` lists the Supabase variables with empty values; `.gitignore` ignores `.env`, `.env.*` (except the example), build output and node_modules.
• A minimal mobile-first shell page (viewport meta, no horizontal scroll at 375px) so `npm run dev` and `build` have something to serve.
Context. CLAUDE.md (stack, structure, commands, quality rules), docs/framing.md, docs/spec/spec-v1.md (domain only; not implemented here),
  docs/roadmap.md stage 1. Match the folder layout in CLAUDE.md.
Tools and permissions. Read the whole repo; edit files; run npm install / scripts; git on branch stage-1-scaffold; open a PR.
  May not: put secrets in the repo, touch Supabase, add a paid service, implement spec v1 (that is stage 5), add CI (that is stage 2).
Limits. New config files at the repo root, `src/`, `tests/`, `index.html`, `public/`; docs/prompts, agent-log, lessons-learned, roadmap tick, README status.
Return your plan before writing any code. State what you are assuming that
you cannot verify, and stop where the files are silent. Do not write code yet.
```

## Plan returned (agent, before code)
1. `package.json` with the CLAUDE.md scripts (`dev`, `build`, `test`, `typecheck`, `lint`, `format`); `e2e` is left out until Playwright arrives in stage 17, rather than a script that fails or lies.
2. `tsconfig.json` (strict, bundler resolution, `noEmit`) covering `src`, `tests` and config files.
3. `vite.config.ts` with the React plugin; `vitest.config.ts` (node environment, `tests/**/*.test.ts(x)`).
4. `eslint.config.js` (flat): `@eslint/js` recommended, `typescript-eslint` strict type-checked, react-hooks, react-refresh, `eslint-config-prettier` last.
5. `.prettierrc.json`, `.prettierignore`, `.editorconfig`.
6. `.gitignore`, `.env.example` (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, empty).
7. `index.html`, `src/main.tsx`, `src/App.tsx`, `src/index.css`: a placeholder shell, mobile-first.
8. A smoke test that renders `App` to a string with `react-dom/server` (no jsdom needed) and a toolchain test that fast-check runs.

## Assumptions the agent could not verify
- TypeScript is pinned to 6.0.x, not the newest 7.0: typescript-eslint 8.74 declares `typescript <6.1.0` as its peer range.
- Node 22 (the version in the run environment) is the target; recorded in `package.json` `engines` and `.nvmrc`.
- Deploy target (Netlify or Vercel) is not chosen yet, so no deploy config is added.
