import { expect, test, type Page } from '@playwright/test';

/** Stub signed-in calendar/leaderboard API payloads so UI smoke needs no Neon. */
async function mockFacilityApis(page: Page): Promise<void> {
  await page.route('**/api/me', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        role: 'staff',
        displayName: 'Demo Staff',
        phoneE164: null,
        smsOptIn: false,
        rating: 5,
      }),
    });
  });

  await page.route('**/api/courts**', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        courts: [
          {
            id: '11111111-1111-4111-8111-111111111101',
            name: 'Main Court',
            active: true,
            isOutdoor: false,
            locationNotes: 'Building A',
            maps: null,
          },
        ],
      }),
    });
  });

  await page.route('**/api/groups**', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        groups: [{ id: '11111111-1111-4111-8111-111111111201', name: 'Tuesday Run' }],
      }),
    });
  });

  await page.route('**/api/reservations**', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        reservations: [
          {
            id: '11111111-1111-4111-8111-111111111301',
            courtId: '11111111-1111-4111-8111-111111111101',
            partyType: 'group',
            groupId: '11111111-1111-4111-8111-111111111201',
            individualId: null,
            startsAt: '2030-01-07T18:00:00.000Z',
            endsAt: '2030-01-07T20:00:00.000Z',
            sessionType: 'pickup',
            status: 'active',
            title: 'Tuesday pickup',
            googleCalendarEventId: null,
          },
        ],
      }),
    });
  });

  await page.route('**/api/weather**', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        advisory: { level: 'none', message: 'Conditions look fine for outdoor play.' },
      }),
    });
  });

  await page.route('**/api/leaderboard**', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        leaderboard: [
          {
            rank: 1,
            profileId: '11111111-1111-4111-8111-111111111001',
            displayName: 'Alex Guard',
            rating: 7,
            gamesPlayed: 4,
            points: 48,
            rebounds: 12,
            assists: 15,
          },
        ],
      }),
    });
  });

  await page.route('**/api/me/history**', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ rating: 5, history: [] }),
    });
  });

  await page.route('**/api/individuals**', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        individuals: [{ id: '11111111-1111-4111-8111-111111111401', displayName: 'Alex Guard' }],
      }),
    });
  });
}

test.describe('Hybrid MVP smoke @ 375px', () => {
  test('home shows Stitch brand and primary nav', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Pickup Teams', level: 1 })).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Primary' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Court Complex' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Rental Log' })).toBeVisible();
    await expect(
      page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Complex' }),
    ).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Pickup' })).toBeVisible();
  });

  test('court complex supports zoom and add court sheet', async ({ page }) => {
    await mockFacilityApis(page);
    await page.goto('/complex');
    await expect(page.getByRole('heading', { name: 'Court Complex', level: 1 })).toBeVisible();
    await page
      .getByRole('button', { name: /Main Court|Court 1/ })
      .first()
      .click();
    await expect(page.getByRole('button', { name: 'Remove' })).toBeVisible();
    await page.getByRole('button', { name: 'Add Court' }).click();
    await expect(page.getByRole('dialog', { name: 'Add Court' })).toBeVisible();
  });

  test('rental log filters and pickup attendance render', async ({ page }) => {
    await mockFacilityApis(page);
    await page.goto('/rentals');
    await expect(page.getByRole('heading', { name: 'Rental Log', level: 1 })).toBeVisible();
    await expect(page.getByRole('button', { name: /All/ })).toBeVisible();

    await page.goto('/pickup');
    await expect(page.getByRole('heading', { name: 'Pickup Game', level: 1 })).toBeVisible();
    await expect(page.getByRole('button', { name: /Generate Balanced Teams/ })).toBeVisible();
  });

  test('assistant FAQ search returns curated answers', async ({ page }) => {
    await page.goto('/assistant');
    await expect(page.getByRole('heading', { name: 'FAQ assistant', level: 1 })).toBeVisible();

    await page.getByLabel('Ask a question').fill('book a court');
    await page.getByRole('button', { name: 'Search FAQ' }).click();

    await expect(page.getByRole('region', { name: 'FAQ answers' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Suggested answers', level: 2 })).toBeVisible();
  });

  test('calendar renders day list with mocked bookings', async ({ page }) => {
    await mockFacilityApis(page);
    await page.goto('/calendar');

    await expect(page.getByRole('heading', { name: 'Court calendar', level: 1 })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Bookings', level: 2 })).toBeVisible();
    await expect(page.getByText('Tuesday pickup')).toBeVisible();
    await expect(page.getByText(/Main Court · group · pickup/)).toBeVisible();
  });

  test('leaderboard renders standings with mocked rows', async ({ page }) => {
    await mockFacilityApis(page);
    await page.goto('/leaderboard');

    await expect(page.getByRole('heading', { name: 'Leaderboard', level: 1 })).toBeVisible();
    await expect(page.getByRole('region', { name: 'Standings' })).toBeVisible();
    await expect(page.getByText('Alex Guard')).toBeVisible();
    await expect(page.getByLabel('Rating 7')).toBeVisible();
  });
});

test.describe('Desktop shell @ 1280px', () => {
  test.use({
    viewport: { width: 1280, height: 800 },
    isMobile: false,
    hasTouch: false,
  });

  test('home uses side rail and hides bottom nav', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Pickup Teams', level: 1 })).toBeVisible();

    const sideRail = page.locator('.st-side-rail');
    await expect(sideRail).toBeVisible();
    await expect(sideRail.getByRole('navigation', { name: 'Primary' })).toBeVisible();
    await expect(sideRail.getByRole('link', { name: 'Complex' })).toBeVisible();
    await expect(sideRail.getByRole('link', { name: 'Pickup' })).toBeVisible();

    await expect(page.locator('.st-bottom-nav')).toBeHidden();
    await expect(page.getByRole('link', { name: 'Court Complex' })).toBeVisible();
  });

  test('complex and rentals expand on wide viewport', async ({ page }) => {
    await mockFacilityApis(page);
    await page.goto('/complex');
    await expect(page.getByRole('heading', { name: 'Court Complex', level: 1 })).toBeVisible();
    await expect(page.locator('.st-side-rail')).toBeVisible();
    await expect(page.locator('.st-court-grid')).toBeVisible();

    await page.goto('/rentals');
    await expect(page.getByRole('heading', { name: 'Rental Log', level: 1 })).toBeVisible();
    await expect(page.locator('.st-rental-list')).toBeVisible();
    await expect(page.locator('.st-bottom-nav')).toBeHidden();
  });
});
