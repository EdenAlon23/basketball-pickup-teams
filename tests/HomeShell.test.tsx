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

// Smoke test for the Next.js scaffold shell (roadmap stack scaffold).
describe('Home shell', () => {
  it('renders the product name as the page heading', () => {
    const html = renderToStaticMarkup(<HomeShell />);
    expect(html).toMatch(/<h1[^>]*>Pickup Teams<\/h1>/);
  });

  it('renders a main landmark for the page content', () => {
    const html = renderToStaticMarkup(<HomeShell />);
    expect(html).toContain('<main');
  });

  it('links to the FAQ assistant', () => {
    const html = renderToStaticMarkup(<HomeShell />);
    expect(html).toContain('href="/assistant"');
    expect(html).toContain('FAQ assistant');
  });
});
