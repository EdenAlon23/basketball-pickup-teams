import { clerkMiddleware } from '@clerk/nextjs/server';

/**
 * Clerk session middleware (Core 3): no path-based matchers.
 * Protect individual pages/layouts/route handlers with `auth.protect()` when those
 * routes land in later stages. Public marketing + sign-in/up stay open.
 */
export default clerkMiddleware();

export const config = {
  matcher: [
    // Skip Next.js internals and static files unless found in search params.
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
};
