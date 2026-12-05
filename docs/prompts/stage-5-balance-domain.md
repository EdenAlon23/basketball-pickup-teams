# Stage 5 prompt: pure team-balance domain

Filled-in copy for the hybrid MVP pickup-domain slice (balance from spec v1), run 2026-12-05.

```
Implement pure team-balance domain for basketball-pickup-teams.

Plan: /cursor/stores/self/plans/hybrid-mvp.plan.md
Spec: docs/spec/spec-v1.md (balance domain). Framing: docs/framing-v2.md.

Branch `stage-5-balance-domain`. Tests first from the spec (Vitest + fast-check as appropriate),
then `src/domain` balance logic. Pure, no I/O. Conventional Commits, open PR (do not merge).
CI green. Prompt in docs/prompts/, agent-log entry.

Do not touch Next/Neon/Clerk scaffold (another worker owns that). If paths conflict with Next
migration, keep domain under a shared path both can use (e.g. `src/domain` or `packages/domain`
— prefer existing CLAUDE.md layout unless Next forces otherwise; document choice).

Report PR URL.
```

## Plan returned (agent, before code)
1. Keep domain at `src/domain/balance.ts` (CLAUDE.md layout). Vite today and a future Next app can both import it; no `packages/` monorepo needed while scaffold migration is elsewhere.
2. Tests in `tests/domain/balance.test.ts` from spec v1: acceptance table, waiting-list off-by-ones (10/11/15), error cases, greedy baseline comparison, fast-check for criteria 2–5 against a brute-force reference in the test file.
3. Implementation: validate → first 10 play → exhaustive unique partitions → min `|sumA−sumB|` → seeded Mulberry32 among ties. Result type `{ ok }` / typed `BalanceError` (no throw on invalid input).
4. Docs: this prompt + `docs/agent-log.md` entry. No Next/Neon/Clerk edits.

## Assumptions the agent could not verify
- Omitted `seed` defaults to `0` (spec says optional; silent on the default).
- Error shape (`TOO_FEW_PLAYERS` / `TOO_MANY_PLAYERS` / `DUPLICATE_IDS` / `RATING_OUT_OF_RANGE`) is inferred from the criteria; codes are not named in the spec.
- Within each team, players keep relative check-in order; for odd playing counts, team A gets `floor(n/2)` players.
- `docs/framing-v2.md` DoD item 6 still points at spec v1 for this domain; no product-surface work in this PR.
