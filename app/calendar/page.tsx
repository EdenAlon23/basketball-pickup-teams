import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { BookingCalendar } from '@/components/BookingCalendar';
import { SiteHeader } from '@/components/SiteHeader';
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
      <SiteHeader current="calendar" />
      <BookingCalendar />
    </main>
  );
}
