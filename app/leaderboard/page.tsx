import Link from 'next/link';
import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { LeaderboardView } from '@/components/LeaderboardView';

export default async function LeaderboardPage() {
  const session = await auth();
  if (!session.userId) {
    redirect('/sign-in');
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
