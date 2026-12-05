import { afterEach, describe, expect, it } from 'vitest';
import { isE2eAuthBypass } from '@/lib/e2eAuth';

describe('isE2eAuthBypass', () => {
  const previousE2e = process.env.E2E_AUTH_BYPASS;
  const previousPublic = process.env.NEXT_PUBLIC_E2E_AUTH_BYPASS;

  afterEach(() => {
    if (previousE2e === undefined) {
      delete process.env.E2E_AUTH_BYPASS;
    } else {
      process.env.E2E_AUTH_BYPASS = previousE2e;
    }
    if (previousPublic === undefined) {
      delete process.env.NEXT_PUBLIC_E2E_AUTH_BYPASS;
    } else {
      process.env.NEXT_PUBLIC_E2E_AUTH_BYPASS = previousPublic;
    }
  });

  it('is false when neither flag is set', () => {
    delete process.env.E2E_AUTH_BYPASS;
    delete process.env.NEXT_PUBLIC_E2E_AUTH_BYPASS;
    expect(isE2eAuthBypass()).toBe(false);
  });

  it('is true when E2E_AUTH_BYPASS=1', () => {
    process.env.E2E_AUTH_BYPASS = '1';
    delete process.env.NEXT_PUBLIC_E2E_AUTH_BYPASS;
    expect(isE2eAuthBypass()).toBe(true);
  });

  it('is true when NEXT_PUBLIC_E2E_AUTH_BYPASS=1', () => {
    delete process.env.E2E_AUTH_BYPASS;
    process.env.NEXT_PUBLIC_E2E_AUTH_BYPASS = '1';
    expect(isE2eAuthBypass()).toBe(true);
  });
});
