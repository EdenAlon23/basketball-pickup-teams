# Stage 6 prompt: spec v2.1 from the turn-1 answers

Filled-in copy of `task-template.md` for roadmap stage 6 (agent run, 2026-12-10, continued from the scheduled run
after Eden answered stage 5 in the session).

```
Write docs/spec/spec-v2.1.md from Eden's turn-1 answers, then bring merged code that disagrees with it into line
where that belongs to this stage.
Intent. Close spiral turn 1. Eden accepted the default for all ten questions in docs/review/turn-1-questions.md;
  those defaults must become spec, not stay as agent guesses. Several defaults are already built; a few contradict
  code on main, and the lesson of 2026-12-09 says the disagreeing code is changed in the stage that writes the new
  spec version.
Specification.
• spec-v2.1.md restates each spec v2 criterion that changed, as a testable criterion, and says for each decision
  whether main already meets it or which roadmap stage implements it. spec-v2.md is not edited.
• Fold in the process notes: the balance module runs in a Vercel route handler, not a Supabase Edge Function.
• Roadmap stage 6 also says "implement src/domain/balance.ts from spec v1, tests first". That module was merged on
  2026-12-05 (agent log "Stage 5, pure team-balance domain"). Verify it against spec v1 with the existing tests;
  do not rewrite it.
• Code changes in this stage are limited to decisions that need no new tables or routes (those are stages 12–13):
  Q9 display time zone. Tests first.
Context. docs/review/turn-1-questions.md, docs/spec/spec-v2.md, docs/spec/spec-v1.md, docs/roadmap.md (6, 12, 13),
  src/components/BookingCalendar.tsx, GameDetailView.tsx, LeaderboardView.tsx, stitch/StatsView.tsx,
  stitch/RentalLogView.tsx, src/domain/balance.ts, tests/domain/balance.test.ts.
Tools and permissions. Read the repo; npm scripts; git on branch stage-6-spec-v2-1; push; PR merged with a merge
  commit after green CI. May not: edit spec-v2.md or spec-v1.md, change the schema or migrations, change auth or
  role rules, add dependencies, weaken tests.
Limits. docs/spec/spec-v2.1.md (new), docs/prompts/stage-6.md, docs/review/turn-1-questions.md (record answers),
  src/lib/facilityTime.ts (new) + tests/lib/facilityTime.test.ts (new), the five components above (formatting only),
  CLAUDE.md (point to spec v2.1), docs/agent-log.md, docs/lessons-learned.md, docs/roadmap.md (tick 5 and 6).
Return your plan before writing any code. State what you are assuming that
you cannot verify, and stop where the files are silent. Do not write code yet.
```

## Plan returned (agent, before writing)
1. Record "Accept the default" under each of the ten questions, attributed to Eden; tick stage 5.
2. Write spec v2.1: a decision table D1–D10, revised criteria (attendance + stored split, rating start/step/clamp
   wording, organizer, customer self-serve, result void, guests, conflict semantics + exclusion constraint,
   one-off sessions + facility time zone, integration choices), each with "met on main" or "stage 12/13".
3. Tests first for `src/lib/facilityTime.ts`: a 20:00 Israel booking shows 20:00 in winter (UTC+2) and in summer
   (UTC+3), independent of the machine's zone; then the module; then switch the five views to it.
4. Run spec v1 balance tests unchanged as the verification of the balance part of the stage.
5. Gates: typecheck, lint, unit tests, format, build, E2E.

## Assumptions the agent could not verify
- "Accept the default" applies to all ten questions (the message did not name a question; the file's instructions
  say that phrase counts as an answer, and the reminder used it for the whole file).
- Display locale: `en-GB` 24-hour, because the UI copy is English and Israeli time is written 24-hour. Not stated
  by Eden; easy to revise.
- Calendar *day* boundaries (which bookings count as "today") stay UTC in this stage; moving them to Asia/Jerusalem
  changes the availability query and belongs to the calendar API stage (13). Written into spec v2.1 as such.
