import { SignIn } from '@clerk/nextjs';

export default function SignInPage() {
  return (
    <main className="app">
      <h1>Sign in</h1>
      <p>Staff and customers use the same Clerk sign-in; roles live in Neon profiles.</p>
      <SignIn />
    </main>
  );
}
