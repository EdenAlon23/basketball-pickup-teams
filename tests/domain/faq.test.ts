import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import {
  DEFAULT_FAQ_ENTRIES,
  matchFaq,
  normalizeFaqQuery,
  type FaqEntry,
  validateAssistantAskInput,
} from '../../src/domain/faq';

const sampleEntries: FaqEntry[] = [
  {
    id: 'book-court',
    question: 'How do I book a court?',
    answer: 'Open the court calendar, pick a free slot, and create a reservation.',
    keywords: ['book', 'booking', 'reserve', 'reservation', 'court', 'calendar'],
  },
  {
    id: 'balanced-teams',
    question: 'How are pickup teams balanced?',
    answer: 'Checked-in players are split to minimize rating difference between two teams.',
    keywords: ['balance', 'balanced', 'teams', 'split', 'pickup', 'rating'],
  },
  {
    id: 'payments',
    question: 'Can I pay for a court rental in the app?',
    answer: 'No. This version tracks reservations only — there is no Stripe or paid checkout.',
    keywords: ['pay', 'payment', 'stripe', 'rental', 'checkout', 'invoice'],
  },
];

describe('normalizeFaqQuery', () => {
  it('lowercases, strips punctuation, and collapses whitespace', () => {
    expect(normalizeFaqQuery('  How do I BOOK a court?!  ')).toBe('how do i book a court');
  });

  it('returns empty string for blank input', () => {
    expect(normalizeFaqQuery('   ')).toBe('');
    expect(normalizeFaqQuery('')).toBe('');
  });
});

describe('matchFaq', () => {
  it('matches a booking question to the court booking FAQ', () => {
    const result = matchFaq('How can I reserve a court on the calendar?', sampleEntries);
    expect(result.status).toBe('matched');
    expect(result.matches[0]?.entry.id).toBe('book-court');
  });

  it('matches team balance wording to the balanced-teams entry', () => {
    const result = matchFaq('How do you split balanced pickup teams by rating?', sampleEntries);
    expect(result.status).toBe('matched');
    expect(result.matches[0]?.entry.id).toBe('balanced-teams');
  });

  it('matches payment questions to the no-payments FAQ', () => {
    const result = matchFaq('Do you support Stripe payment for rentals?', sampleEntries);
    expect(result.status).toBe('matched');
    expect(result.matches[0]?.entry.id).toBe('payments');
  });

  it('returns no_match when nothing scores above the threshold', () => {
    const result = matchFaq('what is the wifi password in the lobby?', sampleEntries);
    expect(result.status).toBe('no_match');
    expect(result.matches).toEqual([]);
  });

  it('returns no_match for empty or whitespace-only queries', () => {
    expect(matchFaq('   ', sampleEntries).status).toBe('no_match');
    expect(matchFaq('', sampleEntries).status).toBe('no_match');
  });

  it('ranks higher-overlap entries first and caps results', () => {
    const result = matchFaq('book court reservation on the calendar', sampleEntries, { limit: 2 });
    expect(result.status).toBe('matched');
    expect(result.matches.length).toBeLessThanOrEqual(2);
    expect(result.matches[0]?.entry.id).toBe('book-court');
    const scores = result.matches.map((m) => m.score);
    expect(scores).toEqual([...scores].sort((a, b) => b - a));
  });

  it('uses the curated DEFAULT_FAQ_ENTRIES knowledge base by default', () => {
    const result = matchFaq('How do I mark attendance for a pickup game?');
    expect(result.status).toBe('matched');
    expect(result.matches[0]?.entry.id).toBe('attendance');
    expect(DEFAULT_FAQ_ENTRIES.some((e) => e.id === 'attendance')).toBe(true);
  });

  it('never invents answers outside the provided entries (property)', () => {
    fc.assert(
      fc.property(fc.string({ maxLength: 80 }), (query) => {
        const result = matchFaq(query, sampleEntries);
        for (const match of result.matches) {
          expect(sampleEntries.map((e) => e.id)).toContain(match.entry.id);
          expect(match.score).toBeGreaterThan(0);
        }
        if (result.status === 'no_match') {
          expect(result.matches).toHaveLength(0);
        } else {
          expect(result.matches.length).toBeGreaterThan(0);
        }
      }),
      { numRuns: 40 },
    );
  });
});

describe('validateAssistantAskInput', () => {
  it('accepts a valid ask payload', () => {
    const result = validateAssistantAskInput({
      question: 'Can groups book after 10pm?',
      replyEmail: 'player@example.com',
      name: 'Alex',
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.question).toBe('Can groups book after 10pm?');
      expect(result.value.replyEmail).toBe('player@example.com');
      expect(result.value.name).toBe('Alex');
    }
  });

  it('trims fields and allows an omitted name', () => {
    const result = validateAssistantAskInput({
      question: '  Weather policy?  ',
      replyEmail: '  eden@example.com ',
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.question).toBe('Weather policy?');
      expect(result.value.replyEmail).toBe('eden@example.com');
      expect(result.value.name).toBeNull();
    }
  });

  it('rejects missing or short questions', () => {
    expect(validateAssistantAskInput({ question: 'hi', replyEmail: 'a@b.co' }).ok).toBe(false);
    expect(validateAssistantAskInput({ replyEmail: 'a@b.co' }).ok).toBe(false);
  });

  it('rejects invalid reply emails', () => {
    expect(validateAssistantAskInput({ question: 'What are the hours?', replyEmail: 'not-an-email' }).ok).toBe(false);
  });

  it('rejects oversized payloads', () => {
    const longQuestion = 'q'.repeat(2001);
    expect(validateAssistantAskInput({ question: longQuestion, replyEmail: 'a@b.co' }).ok).toBe(false);
  });
});
