import { Resend } from 'resend';
import type { AssistantAskInput } from '@/domain/faq';

/** Fixed inbox from framing-v2 / preferences (spec-v2 §2.4). */
export const DEFAULT_ASSISTANT_INBOX = 'edenalon05@gmail.com';

export type ResendMailConfig = {
  apiKey: string;
  from: string;
  inbox: string;
};

export type SendAssistantQuestionResult =
  { ok: true; id: string } | { ok: false; code: 'NOT_CONFIGURED' | 'SEND_FAILED'; message: string };

export function readResendMailConfig(env: Record<string, string | undefined> = process.env): ResendMailConfig | null {
  const apiKey = env.RESEND_API_KEY?.trim() ?? '';
  const from = env.RESEND_FROM_EMAIL?.trim() ?? '';
  if (!apiKey || !from) {
    return null;
  }
  const inbox = env.ASSISTANT_INBOX_EMAIL?.trim() || DEFAULT_ASSISTANT_INBOX;
  return { apiKey, from, inbox };
}

function buildEmailBodies(input: AssistantAskInput): { subject: string; text: string; html: string } {
  const who = input.name ? `${input.name} <${input.replyEmail}>` : input.replyEmail;
  const subject = `[Pickup Teams assistant] Question from ${input.replyEmail}`;
  const text = [
    'A visitor used the in-app FAQ assistant "Ask more" form.',
    '',
    `From: ${who}`,
    `Reply-To: ${input.replyEmail}`,
    '',
    'Question:',
    input.question,
  ].join('\n');

  const html = `
    <p>A visitor used the in-app FAQ assistant <strong>Ask more</strong> form.</p>
    <p><strong>From:</strong> ${escapeHtml(who)}<br/>
    <strong>Reply-To:</strong> ${escapeHtml(input.replyEmail)}</p>
    <p><strong>Question:</strong></p>
    <p>${escapeHtml(input.question).replace(/\n/g, '<br/>')}</p>
  `.trim();

  return { subject, text, html };
}

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/**
 * Send an escalated assistant question via Resend.
 * Returns NOT_CONFIGURED when secrets are missing (CI / local without keys).
 */
export async function sendAssistantQuestionEmail(
  input: AssistantAskInput,
  config: ResendMailConfig | null = readResendMailConfig(),
): Promise<SendAssistantQuestionResult> {
  if (!config) {
    return {
      ok: false,
      code: 'NOT_CONFIGURED',
      message: 'Email is not configured. Set RESEND_API_KEY and RESEND_FROM_EMAIL (see .env.example).',
    };
  }

  const resend = new Resend(config.apiKey);
  const { subject, text, html } = buildEmailBodies(input);

  try {
    const { data, error } = await resend.emails.send({
      from: config.from,
      to: [config.inbox],
      replyTo: input.replyEmail,
      subject,
      text,
      html,
    });

    if (error) {
      return { ok: false, code: 'SEND_FAILED', message: error.message };
    }
    return { ok: true, id: data.id };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to send email';
    return { ok: false, code: 'SEND_FAILED', message };
  }
}
