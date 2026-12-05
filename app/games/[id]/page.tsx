import Link from 'next/link';
import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { GameDetailView } from '@/components/GameDetailView';

type PageProps = { params: Promise<{ id: string }> };

export default async function GamePage({ params }: PageProps) {
  const session = await auth();
  if (!session.userId) {
    redirect('/sign-in');
  }

  const { id } = await params;

  return (
    <main className="app">
      <nav className="app-nav" aria-label="Primary">
        <Link href="/">Home</Link>
        <Link href="/leaderboard">Leaderboard</Link>
        <Link href="/calendar">Calendar</Link>
      </nav>
      <GameDetailView gameId={id} />
    </main>
  );
}
