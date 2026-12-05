import { FaqAssistant } from '@/components/FaqAssistant';
import { SiteHeader } from '@/components/SiteHeader';

/** Public FAQ assistant — curated answers + Resend email escalation. */
export default function AssistantPage() {
  return (
    <main className="app">
      <SiteHeader current="assistant" />
      <FaqAssistant />
    </main>
  );
}
