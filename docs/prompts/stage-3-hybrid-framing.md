# Stage 3 prompt: Hybrid product framing (docs pivot)

Filled-in copy of the coordinator assignment for roadmap stage 3 (hybrid pivot, 2026-12-05).

```
Rewrite in-repo docs for Eden's locked hybrid product. Repo: basketball-pickup-teams.
Project preferences: preferences.md (stack lean Vercel+Neon+auth; integrations without Stripe;
hybrid facility ops + pickup teams with leaderboard and NBA-app-style per-game stats; FAQ assistant
emailing edenalon05@gmail.com).

Locked decisions:
- Product: hybrid — facility ops (courts, groups, individuals, calendar, availability/conflicts) as core
  + pickup teams with leaderboard and NBA-app-style per-game personal stats.
- Stack: Vercel (site + API routes), Neon Postgres (SQL migrations; Drizzle or Prisma), Clerk auth
  (staff vs customer). Render Pro optional later only.
- Integrations (no Stripe/payments): Google Calendar, weather, Google Maps/Places, Twilio SMS,
  Resend or SendGrid email.
- Assistant bot: FAQ answers + option to email further questions to edenalon05@gmail.com.
- Course needs: DB + external APIs + fully functional website.

Do:
1. Read docs/framing.md, docs/roadmap.md, CLAUDE.md, docs/spec/spec-v1.md, docs/lessons-learned.md, preferences.
2. Do NOT edit old framing/spec in place as the sole truth — add framing-v2 and spec-v2; update CLAUDE.md
   and roadmap; save prompt under docs/prompts/; agent-log entry; lessons-learned only if surprising.
3. Branch stage-N-hybrid-framing, Conventional Commits, open a PR (merge commit ready; don't merge).
4. Write short user-facing summary to Project store docs/hybrid-framing-summary.md.
5. Report PR URL + what changed.

Ask Eden only if a course/spec contradiction truly blocks the rewrite; otherwise make clear assumptions
and list them in the PR.
```

## Plan returned (agent, before edits)
1. Leave framing v1 and spec v1 intact as history; add supersession banner on `docs/framing.md`.
2. Add `docs/framing-v2.md` (Chapter 6 four parts + locked stack) and `docs/spec/spec-v2.md` (hybrid product criteria; keep spec v1 as domain core).
3. Rewrite root `CLAUDE.md` and `docs/roadmap.md` for hybrid + Vercel/Neon/Clerk + integrations; renumber open stages after the pivot.
4. Save this prompt; append agent-log; add lessons-learned for the product/stack pivot.
5. Commit on `stage-3-hybrid-framing`, push, open PR with assumptions listed; write store summary.

## Assumptions the agent could not verify with Eden in-thread
Listed in the PR body and in spec v2 §Assumptions (ORM default Drizzle, Next.js migration target, post-game box scores, reservation≠payment, single venue, organizer-as-customer, Resend default, weather provider TBD).
