import Link from 'next/link';
import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { BookingCalendar } from '@/components/BookingCalendar';

export default async function CalendarPage() {
  const session = await auth();
  if (!session.userId) {
    redirect('/sign-in');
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
