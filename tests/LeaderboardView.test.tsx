import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { LeaderboardView } from '../src/components/LeaderboardView';

vi.mock('next/link', () => ({
  default: ({ href, children }: { href: string; children: ReactNode }) => <a href={href}>{children}</a>,
}));

vi.mock('react', async () => {
  const actual = await vi.importActual<typeof import('react')>('react');
  return {
    ...actual,
    useEffect: () => {
      // Skip client data loading in the smoke render.
    },
  };
});

describe('LeaderboardView', () => {
  it('renders standings and personal history landmarks', () => {
    const html = renderToStaticMarkup(<LeaderboardView />);
    expect(html).toMatch(/<h1[^>]*>Leaderboard<\/h1>/);
    expect(html).toContain('Standings');
    expect(html).toContain('Your games');
  });
});
