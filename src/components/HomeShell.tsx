'use client';

import Link from 'next/link';
import { Show, SignInButton, UserButton } from '@clerk/nextjs';

/** Placeholder mobile-first shell. Product screens arrive in later stages. */
export function HomeShell() {
  const e2eBypass = process.env.NEXT_PUBLIC_E2E_AUTH_BYPASS === '1';

  return (
    <main className="app">
      <h1>Pickup Teams</h1>
      <p>
        Facility calendar, balanced pickup splits, leaderboard, and personal box scores in one place. Ask the FAQ
        assistant anytime.
      </p>

      <nav className="app-nav" aria-label="Account">
        <Link href="/assistant">FAQ assistant</Link>
        {e2eBypass ? (
          <>
            <Link href="/calendar">Court calendar</Link>
            <Link href="/leaderboard">Leaderboard</Link>
          </>
        ) : (
          <>
            <Show when="signed-out">
              <SignInButton mode="modal">
                <button type="button">Sign in</button>
              </SignInButton>
              <Link href="/sign-up">Create account</Link>
            </Show>
            <Show when="signed-in">
              <Link href="/calendar">Court calendar</Link>
              <Link href="/leaderboard">Leaderboard</Link>
              <UserButton />
              <Link href="/sign-in">Account</Link>
            </Show>
          </>
        )}
      </nav>

      <p className="stack-note">
        Auth: Clerk (staff vs customer). Database: Neon via Drizzle migrations. Hosting: Vercel.
      </p>
    </main>
  );
}
