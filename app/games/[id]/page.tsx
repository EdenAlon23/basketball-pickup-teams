import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { GameDetailView } from '@/components/GameDetailView';
import { SiteHeader } from '@/components/SiteHeader';

type PageProps = { params: Promise<{ id: string }> };

export default async function GamePage({ params }: PageProps) {
  const session = await auth();
  if (!session.userId) {
    redirect('/sign-in');
  }

  const { id } = await params;

  return (
    <main className="app">
      <SiteHeader current="games" />
      <GameDetailView gameId={id} />
    </main>
  );
}
