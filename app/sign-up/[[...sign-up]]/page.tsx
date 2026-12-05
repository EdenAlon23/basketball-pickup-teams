'use client';

import { SignUp } from '@clerk/nextjs';
import { AuthChrome, stitchClerkAppearance } from '@/components/stitch/AuthChrome';

export default function SignUpPage() {
  const e2eBypass = process.env.NEXT_PUBLIC_E2E_AUTH_BYPASS === '1';

  return (
    <AuthChrome mode="sign-up">
      {e2eBypass ? (
        <p className="st-banner st-banner--muted">E2E auth bypass — Clerk SignUp omitted.</p>
      ) : (
        <SignUp appearance={stitchClerkAppearance} />
      )}
    </AuthChrome>
  );
}
