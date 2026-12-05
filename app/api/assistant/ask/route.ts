import { validateAssistantAskInput } from '@/domain/faq';
import { sendAssistantQuestionEmail } from '@/services/resendMail';

/**
 * POST /api/assistant/ask — escalate an unanswered FAQ to email (Resend).
 * Public contact-style route; no Clerk session required.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const parsed = validateAssistantAskInput(body);
  if (!parsed.ok) {
    return Response.json({ error: parsed.message, code: parsed.code }, { status: 400 });
  }

  const result = await sendAssistantQuestionEmail(parsed.value);
  if (!result.ok) {
    const status = result.code === 'NOT_CONFIGURED' ? 503 : 502;
    return Response.json({ error: result.message, code: result.code }, { status });
  }

  return Response.json({ ok: true, id: result.id });
}
