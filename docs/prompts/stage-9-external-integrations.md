# Stage 9 prompt: external integrations (no Stripe)

Filled-in copy for the hybrid MVP integrations slice, run 2026-12-05.

```
Implement external integrations for basketball-pickup-teams Hybrid MVP (no Stripe).

Plan: /cursor/stores/self/plans/hybrid-mvp.plan.md
Prefs: /cursor/stores/self/preferences.md
Main now has facility calendar, FAQ assistant, stats/leaderboard.

Branch `stage-9-external-integrations`. Conventional Commits. Open PR; do not merge.

Deliver working stubs/adapters with env placeholders + documented secrets, and real client code paths that work when keys are present:
1. Google Calendar — sync/create events for reservations when configured
2. Weather — Open-Meteo preferred (no key) or OpenWeather; show forecast warning on outdoor bookings/calendar
3. Google Maps/Places — court location embed/link on facility pages
4. Twilio SMS — booking confirmation/reminder send path (env placeholders)

Include domain-pure helpers + tests where practical; API routes Clerk-gated where needed; minimal UI hooks on calendar/facility screens. Prompt + agent-log. List assumptions in PR. Report PR URL.
```

## Plan returned (agent, before code)
1. Pure domain: weather advisory, Maps URL builders, Calendar event body, SMS E.164 + message text — tests first.
2. Services (fetch-based, no new npm deps): Open-Meteo/OpenWeather, Google Calendar OAuth refresh, Maps links, Twilio Messages API; NOT_CONFIGURED when secrets missing.
3. Migration `0003_integrations_hooks`: court outdoor/place/coords, reservation calendar event id, profile phone + sms opt-in.
4. Clerk-gated routes: `GET /api/weather`, `POST .../calendar-sync`, `POST .../sms`, `PATCH /api/me`; courts DTO includes maps links.
5. Calendar UI: weather banner, facility Maps section, sync/SMS actions, SMS prefs, outdoor court flag.
6. Document secrets in `.env.example` + README; prompt + agent-log. No Stripe.

## Assumptions the agent could not verify
- Open-Meteo is the default weather provider (no key); OpenWeather is opt-in via `WEATHER_PROVIDER`.
- Google Calendar uses OAuth refresh-token env vars (not a service-account JSON file in the repo).
- Maps open links work without a key; iframe embed needs `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`.
- SMS is opt-in via profile `smsOptIn` + E.164 phone; staff/creator may also pass `toPhone` on the send route.
- Live Google/Twilio/OpenWeather calls are not exercised in CI (config + domain/parser tests only).
- Court lat/lng stored as text for simple Drizzle migration; parsed to numbers at the boundary.
- Cancelled reservations best-effort delete the linked Calendar event when Google is configured.
