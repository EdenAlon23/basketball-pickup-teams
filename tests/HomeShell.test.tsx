import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { HomeShell } from '../src/components/HomeShell';

vi.mock('@clerk/nextjs', () => ({
  Show: ({ when, children }: { when: 'signed-in' | 'signed-out'; children: ReactNode }) =>
    when === 'signed-out' ? <>{children}</> : null,
  SignInButton: ({ children }: { children: ReactNode }) => <>{children}</>,
  UserButton: () => null,
}));

vi.mock('next/link', () => ({
  default: ({ href, children }: { href: string; children: ReactNode }) => <a href={href}>{children}</a>,
}));

vi.mock('next/navigation', () => ({
  usePathname: () => '/',
}));

describe('Home shell', () => {
  it('renders the product name as the page heading', () => {
    const html = renderToStaticMarkup(<HomeShell />);
    expect(html).toMatch(/<h1[^>]*>Pickup Teams<\/h1>/);
  });

  it('renders a main landmark for the page content', () => {
    const html = renderToStaticMarkup(<HomeShell />);
    expect(html).toContain('<main');
  });

  it('links to Court Complex and Rental Log', () => {
    const html = renderToStaticMarkup(<HomeShell />);
    expect(html).toContain('href="/complex"');
    expect(html).toContain('Court Complex');
    expect(html).toContain('href="/rentals"');
    expect(html).toContain('Rental Log');
  });

  it('exposes primary bottom navigation', () => {
    const html = renderToStaticMarkup(<HomeShell />);
    expect(html).toContain('aria-label="Primary"');
    expect(html).toContain('class="st-bottom-nav"');
    expect(html).toContain('href="/pickup"');
  });

  it('includes a desktop side rail for wide layouts', () => {
    const html = renderToStaticMarkup(<HomeShell />);
    expect(html).toContain('class="st-side-rail"');
    expect(html).toContain('aria-label="Desktop primary"');
  });
});
