'use client';

import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { FACILITY_NAME, PRODUCT_NAME } from './demo-data';
import { Icon } from './icons';

type AuthChromeProps = {
  mode: 'sign-in' | 'sign-up';
  children: ReactNode;
};

export function AuthChrome({ mode, children }: AuthChromeProps) {
  const [intent, setIntent] = useState<'player' | 'staff'>('player');

  return (
    <div className="st-shell st-shell--auth">
      <div className="st-auth">
        <div className="st-auth-top">
          <Link className="st-pill st-pill--ghost" href="/">
            <Icon name="arrow_back" />
            Back
          </Link>
          <span className="st-brand-mark">
            <span>AUTH · CLERK</span>
          </span>
        </div>

        <div className="st-auth-brand">
          <div className="st-auth-icon" aria-hidden="true">
            <Icon name="sports_basketball" />
          </div>
          <h1>{PRODUCT_NAME}</h1>
        </div>

        <div className="st-role-toggle" role="group" aria-label="Sign-in intent">
          <button
            type="button"
            aria-pressed={intent === 'player'}
            onClick={() => {
              setIntent('player');
            }}
          >
            Player
          </button>
          <button
            type="button"
            aria-pressed={intent === 'staff'}
            onClick={() => {
              setIntent('staff');
            }}
          >
            Facility Staff
          </button>
        </div>

        <p className="st-auth-note">
          {intent === 'staff'
            ? 'Staff access is granted by Neon profile role after real Clerk sign-in — not a separate password.'
            : 'Players sign in with Clerk. Facility role lives on your Neon profile, not this toggle.'}{' '}
          {mode === 'sign-up' ? 'New accounts default to customer until staff promotion.' : null}
        </p>

        <div className="st-clerk">{children}</div>

        <p className="st-auth-footer">SECURED BY CLERK · {FACILITY_NAME.toUpperCase()}</p>
      </div>
    </div>
  );
}

/** Clerk appearance tokens aligned to the Stitch dark cyan/orange system. */
export const stitchClerkAppearance = {
  variables: {
    colorPrimary: '#00E5FF',
    colorBackground: '#181C24',
    colorInputBackground: '#262A33',
    colorInputText: '#F2F4F8',
    colorText: '#F2F4F8',
    colorTextSecondary: '#9AA3B2',
    colorDanger: '#FF6B6B',
    borderRadius: '0.75rem',
    fontFamily: 'Commissioner, sans-serif',
  },
  elements: {
    card: {
      backgroundColor: '#1C2028',
      border: '1px solid #30343E',
      boxShadow: 'none',
    },
    headerTitle: { display: 'none' },
    headerSubtitle: { display: 'none' },
    socialButtonsBlockButton: {
      minHeight: '44px',
      backgroundColor: '#262A33',
      border: '1px solid #30343E',
      color: '#F2F4F8',
    },
    formButtonPrimary: {
      minHeight: '44px',
      backgroundColor: '#00E5FF',
      color: '#042028',
      fontWeight: '700',
    },
    footerActionLink: { color: '#00E5FF' },
  },
} as const;
