/**
 * CI / local Playwright smoke can set `E2E_AUTH_BYPASS=1` (and
 * `NEXT_PUBLIC_E2E_AUTH_BYPASS=1` for client nav) so pages render without a live
 * Clerk session. Never enable either flag in Vercel Production.
 */
export function isE2eAuthBypass(): boolean {
  return process.env.E2E_AUTH_BYPASS === '1' || process.env.NEXT_PUBLIC_E2E_AUTH_BYPASS === '1';
}
