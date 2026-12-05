# Stage 13 prompt: UI/UX and visual design

Filled-in copy for the hybrid MVP design-system slice, run 2026-12-05.

```
Build the UI/UX and visual design for Pickup Teams (hybrid facility ops + pickup teams).
Live site is thin placeholder; product screens exist but need a cohesive mobile-first design system.

Repo: github.com/EdenAlon23/basketball-pickup-teams (Next.js App Router).
Branch: stage-13-ui-ux. Open a PR (ready for review). Conventional commits.

Hard design rules: one composition first viewport; brand “Pickup Teams” hero-level;
expressive fonts; atmospheric backgrounds; full-bleed hero on landing only; hero budget;
cards only for interaction; one job per section; real visual anchors; 2–3 motions;
avoid purple/cream+serif+terracotta/broadsheet/dark-mode bias/pill spam/multi-shadow/emojis.
CSS variables; 375px; tap ≥44px. Preserve Clerk auth, routes, API wiring, E2E bypass.

Scope: global tokens + typography; redesign home/landing; shared nav/layout; polish
calendar, leaderboard, assistant, sign-in/up, games. Keep functionality.
Save prompt note; report PR URL.
```

## Plan returned (agent, before code)
1. Design tokens in `globals.css` (court-green / amber accent / atmospheric greens) + Syne + Figtree via `next/font`.
2. Full-bleed landing hero in `HomeShell` (brand h1, one lead, one support, CTA Account nav, SVG court atmosphere + motion).
3. Shared `SiteHeader` on calendar / leaderboard / assistant / games; auth shells restyled.
4. Light polish on existing views (eyebrows, interact-surface forms) without changing API wiring or E2E copy.
5. Prompt + agent-log; screenshots if local preview available; PR ready for review.

## Assumptions the agent could not verify
- Existing E2E selectors (exact heading/link labels) remain the contract; visual redesign must not rename them.
- SVG court hero is acceptable as the “dominant image” without external stock licensing.
- No new npm dependencies beyond Google fonts loaded by `next/font` (already in Next).
