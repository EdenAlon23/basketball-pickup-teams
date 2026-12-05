import Link from 'next/link';
import { SignIn } from '@clerk/nextjs';

export default function SignInPage() {
  return (
    <main className="auth-shell">
      <Link href="/" className="site-brand">
        Pickup Teams
      </Link>
      <h1>Sign in</h1>
      <p>Staff and customers use the same Clerk sign-in; roles live in Neon profiles.</p>
      <div className="auth-panel">
        <SignIn />
      </div>
    </main>
  );
}
