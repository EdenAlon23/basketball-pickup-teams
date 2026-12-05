# Stage 8 prompt: FAQ assistant bot

Filled-in copy for the hybrid MVP assistant-bot slice, run 2026-12-05.

```
Implement FAQ assistant bot for basketball-pickup-teams Hybrid MVP.

Plan: /cursor/stores/self/plans/hybrid-mvp.plan.md
Prefs: /cursor/stores/self/preferences.md (email follow-ups to edenalon05@gmail.com)

Branch `stage-8-faq-assistant`. Conventional Commits. Open PR; do not merge.

Deliver:
- In-app assistant UI (mobile-first) answering common facility/pickup FAQ from a curated knowledge base (can start rule/FAQ-based; no need for a paid LLM unless already in deps)
- Option to send further questions by email to edenalon05@gmail.com via Resend (env placeholders; document secrets)
- API route for contact/ask; tests for FAQ matching if pure logic
- Prompt + agent-log
Do not implement calendar/stats/integrations owned by other tasks. No Stripe.

Report PR URL.
```

## Plan returned (agent, before code)
1. Pure FAQ domain (`src/domain/faq.ts`): curated entries, normalize + keyword score matcher, ask-payload validation; Vitest + fast-check first.
2. Resend wrapper (`src/services/resendMail.ts`) + `POST /api/assistant/ask` (public contact route; 503 if secrets missing).
3. Mobile `/assistant` UI: search / browse FAQ, “Ask more” email form; home link; CSS tap targets ≥ 44px.
4. Document `RESEND_*` / `ASSISTANT_INBOX_EMAIL` in `.env.example` + README.
5. Prompt + agent-log. No calendar/stats/Maps/Twilio/Stripe work.

## Assumptions the agent could not verify
- Rule/FAQ matching (no LLM) is enough for this slice; curated answers only.
- Assistant page is public (no Clerk gate); email escalation is a contact form.
- Default inbox `edenalon05@gmail.com`; override via `ASSISTANT_INBOX_EMAIL`.
- `resend` npm SDK is the transactional mailer (new dep; one-line reason in PR).
- Live Resend delivery is not exercised in CI (config tests + domain tests only).
