# Stage 15 — Desktop layout mode

Add a proper desktop layout (≥1024px) for Pickup Teams / Eastside Hoops Lab while keeping the mobile Stitch experience at phone widths.

## Must ship
- Wider content shell (~1100–1280px / fluid with gutters)
- Side rail (or top nav) for Home · Complex · Rentals · Pickup on desktop; keep bottom nav on mobile
- Expand Court Complex grid, home tiles, rental log, pickup, stats/players/staff where cramped
- Stay on Stitch tokens (dark `#0F131C`, cyan `#00E5FF`, orange `#FE6A2A`)
- Preserve tap targets ≥44px; do not weaken tests; add Playwright desktop viewport coverage
- Branch from main; Conventional Commits; prompt + agent-log; ready-for-review PR with merge-commit preference

## Context
- Stitch UI merged via PR #13 (stage-14)
- Brief: Project store `docs/stitch/IMPLEMENTATION-BRIEF.md`
- Outcome: Pickup Teams UI design / BPT-14 Desktop layout mode
