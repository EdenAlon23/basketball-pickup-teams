import Link from 'next/link';
import { FaqAssistant } from '@/components/FaqAssistant';

/** Public FAQ assistant — curated answers + Resend email escalation. */
export default function AssistantPage() {
  return (
    <main className="app">
      <nav className="app-nav" aria-label="Primary">
        <Link href="/">Home</Link>
      </nav>
      <FaqAssistant />
    </main>
  );
}
