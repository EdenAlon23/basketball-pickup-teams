# Stage 10 prompt: polish and deploy readiness

Filled-in copy for the hybrid MVP polish-deploy slice, run 2026-12-05.

```
Polish and deploy readiness for basketball-pickup-teams Hybrid MVP.

Plan: /cursor/stores/self/plans/hybrid-mvp.plan.md
Prefs: /cursor/stores/self/preferences.md
Main has integrations (PR #9), FAQ, stats, facility, scaffold.

Branch `stage-10-polish-deploy`. Conventional Commits. Open PR; do not merge.

Deliver:
1. Playwright E2E smoke at 375px (calendar, assistant, leaderboard/home) — add to package.json + CI if feasible without live secrets (mock/stub auth as needed; document)
2. Demo seed script or documented seed SQL for Neon (courts/groups/sample bookings) safe for local/demo
3. Vercel deploy config (`vercel.json` if needed) + README deploy steps for Vercel + Neon + Clerk env
4. Any small mobile UX polish for tap targets ≥44px on key screens if quick wins
5. Prompt + agent-log

Do not invent paid services. List assumptions. Report PR URL.
```

## Plan returned (agent, before code)
1. CI-only `E2E_AUTH_BYPASS` (+ public twin) so Playwright can render `/calendar` and `/leaderboard` without live Clerk; mock `/api/*` in specs; document never-on-Vercel.
2. Playwright at 375px: home, assistant FAQ search, calendar bookings list, leaderboard standings; `npm run e2e` + CI job with Chromium.
3. `scripts/seed-demo.sql` + `npm run db:seed` (Neon HTTP via existing `@neondatabase/serverless`).
4. Minimal `vercel.json` + README deploy steps (Vercel + Neon + Clerk; optional integrations).
5. Nav/link tap-target polish (≥44px padding/inline-flex). Prompt + agent-log. No paid services.

## Assumptions the agent could not verify
- E2E smoke with auth bypass + API mocks satisfies the polish slice; full Clerk testing tokens / live Neon E2E wait for Eden’s secrets (roadmap hardening).
- Demo seed Clerk ids (`user_demo_*`) do not match real Clerk users until Eden remaps them.
- Vercel free tier + Neon free + Clerk free are enough; no Render Pro / paid add-ons.
- `vercel.json` only pins install/build; framework auto-detect remains Next.js.
- Tap-target polish is CSS-only on existing key screens (home nav, maps links); no visual redesign.
