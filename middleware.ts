import { clerkMiddleware } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { isE2eAuthBypass } from '@/lib/e2eAuth';

/**
 * Clerk session middleware (Core 3): no path-based matchers.
 * Protect individual pages/layouts/route handlers with `auth.protect()` when those
 * routes land in later stages. Public marketing + sign-in/up stay open.
 *
 * When `E2E_AUTH_BYPASS=1` (Playwright CI/local smoke only), skip Clerk so the app
 * boots without live secrets. Never set that flag in Vercel Production.
 */
function e2ePassthroughMiddleware(): NextResponse {
  return NextResponse.next();
}

export default isE2eAuthBypass() ? e2ePassthroughMiddleware : clerkMiddleware();

export const config = {
  matcher: [
    // Skip Next.js internals and static files unless found in search params.
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
};
