import Link from 'next/link';
import { SignUp } from '@clerk/nextjs';

export default function SignUpPage() {
  return (
    <main className="auth-shell">
      <Link href="/" className="site-brand">
        Pickup Teams
      </Link>
      <h1>Create account</h1>
      <p>New accounts default to the customer role until staff promotion.</p>
      <div className="auth-panel">
        <SignUp />
      </div>
    </main>
  );
}
