import { describe, expect, it } from 'vitest';
import {
  DEFAULT_ASSISTANT_INBOX,
  readResendMailConfig,
  sendAssistantQuestionEmail,
} from '../../src/services/resendMail';

describe('readResendMailConfig', () => {
  it('returns null when API key or from address is missing', () => {
    expect(readResendMailConfig({})).toBeNull();
    expect(readResendMailConfig({ RESEND_API_KEY: 're_test' })).toBeNull();
    expect(readResendMailConfig({ RESEND_FROM_EMAIL: 'bot@example.com' })).toBeNull();
  });

  it('defaults the inbox to edenalon05@gmail.com', () => {
    const config = readResendMailConfig({
      RESEND_API_KEY: 're_test',
      RESEND_FROM_EMAIL: 'Pickup Teams <bot@example.com>',
    });
    expect(config).toEqual({
      apiKey: 're_test',
      from: 'Pickup Teams <bot@example.com>',
      inbox: DEFAULT_ASSISTANT_INBOX,
    });
  });

  it('honors ASSISTANT_INBOX_EMAIL when set', () => {
    const config = readResendMailConfig({
      RESEND_API_KEY: 're_test',
      RESEND_FROM_EMAIL: 'bot@example.com',
      ASSISTANT_INBOX_EMAIL: 'other@example.com',
    });
    expect(config?.inbox).toBe('other@example.com');
  });
});

describe('sendAssistantQuestionEmail', () => {
  it('returns NOT_CONFIGURED without calling Resend when config is null', async () => {
    const result = await sendAssistantQuestionEmail(
      {
        question: 'What are weekend hours?',
        replyEmail: 'player@example.com',
        name: null,
      },
      null,
    );
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.code).toBe('NOT_CONFIGURED');
      expect(result.message).toContain('RESEND_API_KEY');
    }
  });
});
