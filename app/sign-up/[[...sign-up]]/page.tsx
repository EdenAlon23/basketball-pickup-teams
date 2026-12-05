import { SignUp } from '@clerk/nextjs';

export default function SignUpPage() {
  return (
    <main className="app">
      <h1>Create account</h1>
      <p>New accounts default to the customer role until staff promotion.</p>
      <SignUp />
    </main>
  );
}
