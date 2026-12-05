import Link from 'next/link';
import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { BookingCalendar } from '@/components/BookingCalendar';
import { isE2eAuthBypass } from '@/lib/e2eAuth';

export default async function CalendarPage() {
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
        <Link href="/leaderboard">Leaderboard</Link>
      </nav>
      <BookingCalendar />
    </main>
  );
}
