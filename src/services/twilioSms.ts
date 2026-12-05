import { buildBookingSms, type BookingSmsInput } from '@/domain/smsMessage';

export type TwilioSmsConfig = {
  accountSid: string;
  authToken: string;
  fromNumber: string;
};

export type SendSmsResult =
  { ok: true; sid: string } | { ok: false; code: 'NOT_CONFIGURED' | 'INVALID_INPUT' | 'SEND_FAILED'; message: string };

export function readTwilioSmsConfig(env: Record<string, string | undefined> = process.env): TwilioSmsConfig | null {
  const accountSid = env.TWILIO_ACCOUNT_SID?.trim() ?? '';
  const authToken = env.TWILIO_AUTH_TOKEN?.trim() ?? '';
  const fromNumber = env.TWILIO_FROM_NUMBER?.trim() ?? '';
  if (!accountSid || !authToken || !fromNumber) {
    return null;
  }
  return { accountSid, authToken, fromNumber };
}

/**
 * Send a booking confirmation or reminder via Twilio REST.
 * Returns NOT_CONFIGURED when secrets are missing (CI / local without keys).
 */
export async function sendBookingSms(
  input: BookingSmsInput,
  config: TwilioSmsConfig | null = readTwilioSmsConfig(),
): Promise<SendSmsResult> {
  if (!config) {
    return {
      ok: false,
      code: 'NOT_CONFIGURED',
      message:
        'Twilio SMS is not configured. Set TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_FROM_NUMBER (see .env.example).',
    };
  }

  const built = buildBookingSms(input);
  if (!built.ok) {
    return { ok: false, code: 'INVALID_INPUT', message: built.message };
  }

  const url = `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(config.accountSid)}/Messages.json`;
  const body = new URLSearchParams({
    To: built.to,
    From: config.fromNumber,
    Body: built.body,
  });
  const auth = Buffer.from(`${config.accountSid}:${config.authToken}`).toString('base64');

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body,
    });
    const data: unknown = await response.json();
    if (!response.ok) {
      return {
        ok: false,
        code: 'SEND_FAILED',
        message: extractTwilioError(data) || `Twilio HTTP ${String(response.status)}`,
      };
    }
    const sid = typeof data === 'object' && data !== null ? (data as Record<string, unknown>).sid : null;
    if (typeof sid !== 'string' || !sid) {
      return { ok: false, code: 'SEND_FAILED', message: 'Twilio response missing sid' };
    }
    return { ok: true, sid };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Twilio send failed';
    return { ok: false, code: 'SEND_FAILED', message };
  }
}

function extractTwilioError(data: unknown): string | null {
  if (typeof data !== 'object' || data === null) {
    return null;
  }
  const message = (data as Record<string, unknown>).message;
  return typeof message === 'string' ? message : null;
}
