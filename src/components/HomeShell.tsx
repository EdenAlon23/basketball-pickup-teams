'use client';

import Link from 'next/link';
import { Show, SignInButton, UserButton } from '@clerk/nextjs';

/** Landing shell: brand-first full-bleed hero, then one-job product sections. */
export function HomeShell() {
  const e2eBypass = process.env.NEXT_PUBLIC_E2E_AUTH_BYPASS === '1';

  return (
    <main className="landing">
      <section className="hero" aria-label="Pickup Teams">
        <div className="hero-media" aria-hidden="true" />
        <div className="hero-glow" aria-hidden="true" />
        <div className="hero-content">
          <h1>Pickup Teams</h1>
          <p className="hero-lead">Courts run clean. Games stay fair.</p>
          <p className="hero-support">
            Facility calendar, balanced splits, leaderboard, and personal box scores — built for the phone at the gym.
          </p>

          <nav className="app-nav" aria-label="Account">
            <Link href="/assistant">FAQ assistant</Link>
            {e2eBypass ? (
              <>
                <Link className="cta-primary" href="/calendar">
                  Court calendar
                </Link>
                <Link href="/leaderboard">Leaderboard</Link>
              </>
            ) : (
              <>
                <Show when="signed-out">
                  <SignInButton mode="modal">
                    <button type="button" className="cta-primary">
                      Sign in
                    </button>
                  </SignInButton>
                  <Link href="/sign-up">Create account</Link>
                </Show>
                <Show when="signed-in">
                  <Link className="cta-primary" href="/calendar">
                    Court calendar
                  </Link>
                  <Link href="/leaderboard">Leaderboard</Link>
                  <UserButton />
                  <Link href="/sign-in">Account</Link>
                </Show>
              </>
            )}
          </nav>
        </div>
      </section>

      <div className="landing-after">
        <section>
          <h2>Facility calendar</h2>
          <p>See court usage, book groups or individuals, and catch conflicts before tip-off.</p>
        </section>
        <section>
          <h2>Balanced pickup</h2>
          <p>Split checked-in players into fair teams with ratings that update after the game.</p>
        </section>
        <section>
          <h2>Standings &amp; box scores</h2>
          <p>Group leaderboard plus NBA-app-style personal stats for every recorded run.</p>
        </section>
        <section>
          <h2>FAQ assistant</h2>
          <p>Curated answers on booking, attendance, and ratings — or email the facility contact.</p>
        </section>
      </div>
    </main>
  );
}
