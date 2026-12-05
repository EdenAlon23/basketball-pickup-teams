import Link from 'next/link';

type SiteHeaderProps = {
  /** Current path segment for subtle active styling (optional). */
  current?: 'home' | 'calendar' | 'leaderboard' | 'assistant' | 'games';
};

/** Compact product chrome for authenticated and public app pages. */
export function SiteHeader({ current }: SiteHeaderProps) {
  return (
    <header className="site-header">
      <Link href="/" className="site-brand">
        Pickup Teams
      </Link>
      <nav className="site-nav" aria-label="Primary">
        <Link href="/" aria-current={current === 'home' ? 'page' : undefined}>
          Home
        </Link>
        <Link href="/calendar" aria-current={current === 'calendar' ? 'page' : undefined}>
          Calendar
        </Link>
        <Link href="/leaderboard" aria-current={current === 'leaderboard' ? 'page' : undefined}>
          Leaderboard
        </Link>
        <Link href="/assistant" aria-current={current === 'assistant' ? 'page' : undefined}>
          FAQ
        </Link>
      </nav>
    </header>
  );
}
