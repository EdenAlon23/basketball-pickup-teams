import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { ClerkProvider } from '@clerk/nextjs';
import { Albert_Sans, Commissioner, Source_Code_Pro } from 'next/font/google';
import { isE2eAuthBypass } from '@/lib/e2eAuth';
import './globals.css';
import './stitch.css';

const albert = Albert_Sans({
  subsets: ['latin'],
  variable: '--font-albert',
  display: 'swap',
});

const commissioner = Commissioner({
  subsets: ['latin'],
  variable: '--font-commissioner',
  display: 'swap',
});

const sourceCode = Source_Code_Pro({
  subsets: ['latin'],
  variable: '--font-source-code',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Pickup Teams · Eastside Hoops Lab',
  description:
    'Hybrid basketball facility ops and pickup teams: courts, calendar, balanced splits, leaderboard, and personal stats.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0F131C',
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  const document = (
    <html lang="en" className={`${albert.variable} ${commissioner.variable} ${sourceCode.variable}`}>
      <body>{children}</body>
    </html>
  );

  // Playwright CI builds with E2E_AUTH_BYPASS so ClerkProvider is not required.
  if (isE2eAuthBypass()) {
    return document;
  }

  return <ClerkProvider>{document}</ClerkProvider>;
}
