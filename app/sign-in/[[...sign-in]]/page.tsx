'use client';

import { SignIn } from '@clerk/nextjs';
import { AuthChrome, stitchClerkAppearance } from '@/components/stitch/AuthChrome';

export default function SignInPage() {
  const e2eBypass = process.env.NEXT_PUBLIC_E2E_AUTH_BYPASS === '1';

  return (
    <AuthChrome mode="sign-in">
      {e2eBypass ? (
        <p className="st-banner st-banner--muted">E2E auth bypass — Clerk SignIn omitted.</p>
      ) : (
        <SignIn appearance={stitchClerkAppearance} />
      )}
    </AuthChrome>
  );
}
