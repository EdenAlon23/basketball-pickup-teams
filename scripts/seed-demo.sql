-- Demo seed for local / Neon preview databases.
-- Safe to re-run: fixed UUIDs + ON CONFLICT DO NOTHING / upsert by id.
-- Does not touch production secrets. Not applied by migrations — run explicitly:
--   npm run db:seed
-- or paste into the Neon SQL Editor after `npm run db:migrate`.
--
-- Clerk user ids below are placeholders (user_demo_*). Replace with real Clerk
-- ids only if you want the seeded profiles to match live sign-ins.

BEGIN;

INSERT INTO profiles (id, clerk_user_id, role, display_name, rating, sms_opt_in)
VALUES
  ('11111111-1111-4111-8111-111111111001', 'user_demo_staff_seed', 'staff', 'Demo Staff', 5, false),
  ('11111111-1111-4111-8111-111111111002', 'user_demo_player_a', 'customer', 'Alex Guard', 7, false),
  ('11111111-1111-4111-8111-111111111003', 'user_demo_player_b', 'customer', 'Blake Wing', 6, false)
ON CONFLICT (clerk_user_id) DO NOTHING;

INSERT INTO courts (id, name, location_notes, is_outdoor, place_id, latitude, longitude, active)
VALUES
  (
    '11111111-1111-4111-8111-111111111101',
    'Main Court',
    'Building A — north hoop',
    false,
    NULL,
    '32.0853',
    '34.7818',
    true
  ),
  (
    '11111111-1111-4111-8111-111111111102',
    'Outdoor Court',
    'Side lot — weather advisory applies',
    true,
    NULL,
    '32.0853',
    '34.7818',
    true
  )
ON CONFLICT (id) DO NOTHING;

INSERT INTO groups (id, name)
VALUES
  ('11111111-1111-4111-8111-111111111201', 'Tuesday Run'),
  ('11111111-1111-4111-8111-111111111202', 'Weekend Mix')
ON CONFLICT (id) DO NOTHING;

INSERT INTO individuals (id, display_name, profile_id)
VALUES
  ('11111111-1111-4111-8111-111111111211', 'Walk-in Pat', NULL),
  ('11111111-1111-4111-8111-111111111212', 'Alex Guard', '11111111-1111-4111-8111-111111111002')
ON CONFLICT (id) DO NOTHING;

-- Sample bookings for "today" UTC evening + tomorrow morning (relative so the calendar day view shows them).
DELETE FROM reservations
WHERE id IN (
  '11111111-1111-4111-8111-111111111301',
  '11111111-1111-4111-8111-111111111302',
  '11111111-1111-4111-8111-111111111303'
);

INSERT INTO reservations (
  id,
  court_id,
  party_type,
  group_id,
  individual_id,
  starts_at,
  ends_at,
  session_type,
  status,
  title,
  created_by_profile_id
)
VALUES
  (
    '11111111-1111-4111-8111-111111111301',
    '11111111-1111-4111-8111-111111111101',
    'group',
    '11111111-1111-4111-8111-111111111201',
    NULL,
    date_trunc('day', now() AT TIME ZONE 'utc') + interval '18 hours',
    date_trunc('day', now() AT TIME ZONE 'utc') + interval '20 hours',
    'pickup',
    'active',
    'Tuesday pickup',
    '11111111-1111-4111-8111-111111111001'
  ),
  (
    '11111111-1111-4111-8111-111111111302',
    '11111111-1111-4111-8111-111111111102',
    'group',
    '11111111-1111-4111-8111-111111111202',
    NULL,
    date_trunc('day', now() AT TIME ZONE 'utc') + interval '1 day' + interval '9 hours',
    date_trunc('day', now() AT TIME ZONE 'utc') + interval '1 day' + interval '11 hours',
    'facility',
    'active',
    'Weekend facility block',
    '11111111-1111-4111-8111-111111111001'
  ),
  (
    '11111111-1111-4111-8111-111111111303',
    '11111111-1111-4111-8111-111111111101',
    'individual',
    NULL,
    '11111111-1111-4111-8111-111111111211',
    date_trunc('day', now() AT TIME ZONE 'utc') + interval '1 day' + interval '14 hours',
    date_trunc('day', now() AT TIME ZONE 'utc') + interval '1 day' + interval '15 hours',
    'facility',
    'active',
    'Walk-in hour',
    '11111111-1111-4111-8111-111111111001'
  );

COMMIT;
