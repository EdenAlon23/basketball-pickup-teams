import Link from 'next/link';
import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { LeaderboardView } from '@/components/LeaderboardView';
import { isE2eAuthBypass } from '@/lib/e2eAuth';

export default async function LeaderboardPage() {
  if (!isE2eAuthBypass()) {
    const session = await auth();
    if (!session.userId) {
      redirect('/sign-in');
    }
  }

  return (
    <main className="app">
      <nav className="app-nav" aria-label="Primary">
        <Link href="/">Home</Link>
        <Link href="/calendar">Calendar</Link>
      </nav>
      <LeaderboardView />
    </main>
  );
}
