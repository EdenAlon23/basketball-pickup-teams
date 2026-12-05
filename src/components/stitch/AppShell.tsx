'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { Show, SignInButton, UserButton } from '@clerk/nextjs';
import { FACILITY_NAME, PRODUCT_NAME } from './demo-data';
import { Icon } from './icons';

const NAV = [
  { href: '/', label: 'Home', icon: 'home' },
  { href: '/complex', label: 'Complex', icon: 'grid_view' },
  { href: '/rentals', label: 'Rentals', icon: 'event_note' },
  { href: '/pickup', label: 'Pickup', icon: 'sports_basketball' },
] as const;

type AppShellProps = {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  actions?: ReactNode;
  showBrand?: boolean;
};

function isCurrentPath(pathname: string, href: string): boolean {
  return href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);
}

function PrimaryNavLinks({ pathname, className }: { pathname: string; className?: string }) {
  return (
    <>
      {NAV.map((item) => {
        const current = isCurrentPath(pathname, item.href);
        return (
          <Link key={item.href} href={item.href} className={className} aria-current={current ? 'page' : undefined}>
            <Icon name={item.icon} />
            {item.label}
          </Link>
        );
      })}
    </>
  );
}

export function AppShell({ children, title, subtitle, actions, showBrand = true }: AppShellProps) {
  const pathname = usePathname();
  const e2eBypass = process.env.NEXT_PUBLIC_E2E_AUTH_BYPASS === '1';

  return (
    <div className="st-shell">
      <aside className="st-side-rail" aria-label="Desktop primary">
        <div className="st-side-rail-brand">
          <strong>{FACILITY_NAME}</strong>
          <span>{PRODUCT_NAME}</span>
        </div>
        <nav className="st-side-nav" aria-label="Primary">
          <PrimaryNavLinks pathname={pathname} className="st-side-nav-link" />
        </nav>
        <div className="st-side-rail-foot">
          <Link className="st-side-nav-link" href="/stats">
            <Icon name="analytics" />
            Stats
          </Link>
          <Link className="st-side-nav-link" href="/staff">
            <Icon name="badge" />
            Staff
          </Link>
        </div>
      </aside>

      <div className="st-shell-body">
        <header className="st-header">
          {showBrand ? (
            <div className="st-brand-mark">
              <strong>{FACILITY_NAME}</strong>
              <span>{PRODUCT_NAME}</span>
            </div>
          ) : (
            <div className="st-brand-mark">
              <strong>{title ?? PRODUCT_NAME}</strong>
              {subtitle ? <span>{subtitle}</span> : null}
            </div>
          )}
          <div className="st-header-actions">
            {actions}
            {e2eBypass ? (
              <Link className="st-pill st-pill--ghost" href="/sign-in">
                Sign In
              </Link>
            ) : (
              <>
                <Show when="signed-out">
                  <SignInButton mode="modal">
                    <button type="button" className="st-pill st-pill--ghost">
                      Sign In
                    </button>
                  </SignInButton>
                </Show>
                <Show when="signed-in">
                  <UserButton />
                </Show>
              </>
            )}
          </div>
        </header>

        <main className="st-main st-main--flush">
          {showBrand && title ? (
            <>
              <h1 className="st-title">{title}</h1>
              {subtitle ? <p className="st-lead">{subtitle}</p> : null}
            </>
          ) : null}
          {children}
        </main>

        <nav className="st-bottom-nav" aria-label="Primary">
          <PrimaryNavLinks pathname={pathname} />
        </nav>
      </div>
    </div>
  );
}
