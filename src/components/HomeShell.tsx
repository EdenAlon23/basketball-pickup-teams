'use client';

import Link from 'next/link';
import { Show, SignInButton, UserButton } from '@clerk/nextjs';

/** Placeholder mobile-first shell. Product screens arrive in later stages. */
export function HomeShell() {
  return (
    <main className="app">
      <h1>Pickup Teams</h1>
      <p>
        Facility calendar and pickup teams in one place. Stack scaffold is up — booking UI and integrations come next.
      </p>

      <nav className="app-nav" aria-label="Account">
        <Show when="signed-out">
          <SignInButton mode="modal">
            <button type="button">Sign in</button>
          </SignInButton>
          <Link href="/sign-up">Create account</Link>
        </Show>
        <Show when="signed-in">
          <Link href="/calendar">Court calendar</Link>
          <UserButton />
          <Link href="/sign-in">Account</Link>
        </Show>
      </nav>

      <p className="stack-note">
        Auth: Clerk (staff vs customer). Database: Neon via Drizzle migrations. Hosting: Vercel.
      </p>
    </main>
  );
}
