import { defineConfig, devices } from '@playwright/test';

const port = 3000;
const baseURL = `http://127.0.0.1:${String(port)}`;

/**
 * Mobile-first E2E smoke at 375px. CI builds with E2E_AUTH_BYPASS so Clerk/Neon
 * live secrets are not required; API responses are mocked in the specs.
 * Uses Chromium (not WebKit) so CI only installs one browser.
 */
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  ...(process.env.CI ? { workers: 1 } : {}),
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  use: {
    baseURL,
    ...devices['Desktop Chrome'],
    viewport: { width: 375, height: 812 },
    isMobile: true,
    hasTouch: true,
    trace: 'on-first-retry',
  },
  webServer: {
    command: 'npm run start',
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: {
      ...process.env,
      PORT: String(port),
      E2E_AUTH_BYPASS: '1',
      NEXT_PUBLIC_E2E_AUTH_BYPASS: '1',
      NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY:
        process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ?? 'pk_test_Y2ktcGxhY2Vob2xkZXItZm9yLWNpLW9ubHk',
      CLERK_SECRET_KEY: process.env.CLERK_SECRET_KEY ?? 'sk_test_Y2ktcGxhY2Vob2xkZXItZm9yLWNpLW9ubHk',
      DATABASE_URL: process.env.DATABASE_URL ?? 'postgresql://ci:ci@127.0.0.1:5432/ci_placeholder',
    },
  },
});
