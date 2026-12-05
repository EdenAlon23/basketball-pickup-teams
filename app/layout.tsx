import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { ClerkProvider } from '@clerk/nextjs';
import { isE2eAuthBypass } from '@/lib/e2eAuth';
import './globals.css';

export const metadata: Metadata = {
  title: 'Pickup Teams',
  description:
    'Hybrid basketball facility ops and pickup teams: courts, calendar, balanced splits, leaderboard, and personal stats.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  const document = (
    <html lang="en">
      <body>{children}</body>
    </html>
  );

  // Playwright CI builds with E2E_AUTH_BYPASS so ClerkProvider is not required.
  if (isE2eAuthBypass()) {
    return document;
  }

  return <ClerkProvider>{document}</ClerkProvider>;
}
