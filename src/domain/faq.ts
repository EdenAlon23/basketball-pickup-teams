/**
 * Pure FAQ matching for the in-app assistant (spec-v2 §2.4 item 18).
 * Answers come only from a curated knowledge base — no LLM. No I/O.
 */

export type FaqEntry = {
  id: string;
  question: string;
  answer: string;
  keywords: string[];
};

export type FaqMatch = {
  entry: FaqEntry;
  score: number;
};

export type FaqMatchStatus = 'matched' | 'no_match';

export type FaqMatchResult = {
  status: FaqMatchStatus;
  matches: FaqMatch[];
};

export type FaqMatchOptions = {
  /** Minimum score to count as a match (default 2). */
  threshold?: number;
  /** Max matches to return, highest score first (default 3). */
  limit?: number;
};

export type AssistantAskInput = {
  question: string;
  replyEmail: string;
  name: string | null;
};

export type AssistantAskOk = { ok: true; value: AssistantAskInput };
export type AssistantAskInvalid = { ok: false; code: string; message: string };
export type AssistantAskValidation = AssistantAskOk | AssistantAskInvalid;

/** Curated facility + pickup FAQ. Keep answers factual; escalate unknowns by email. */
export const DEFAULT_FAQ_ENTRIES: readonly FaqEntry[] = [
  {
    id: 'book-court',
    question: 'How do I book a court?',
    answer:
      'Sign in, open Court calendar, choose a court and time window that is free, then create a reservation. Overlapping bookings on the same court are rejected.',
    keywords: ['book', 'booking', 'reserve', 'reservation', 'court', 'calendar', 'slot', 'schedule'],
  },
  {
    id: 'roles',
    question: 'What is the difference between staff and customer?',
    answer:
      'Staff manage courts, groups, individuals, and facility calendar ops. Customers can sign in, book allowed self-serve slots, join pickup sessions, and view their history.',
    keywords: ['staff', 'customer', 'role', 'roles', 'permission', 'access', 'clerk'],
  },
  {
    id: 'conflicts',
    question: 'What happens if two bookings overlap on the same court?',
    answer:
      'The app treats court time as exclusive. An overlapping active reservation is a conflict and is rejected so the court is never double-booked.',
    keywords: ['conflict', 'overlap', 'double', 'double-book', 'busy', 'available', 'availability'],
  },
  {
    id: 'attendance',
    question: 'How do I mark attendance for a pickup game?',
    answer:
      'Open the pickup session on the calendar and mark yourself in, out, or maybe. The organizer sees a live count of who is coming.',
    keywords: ['attendance', 'check-in', 'checkin', 'rsvp', 'coming', 'in', 'out', 'maybe', 'pickup'],
  },
  {
    id: 'balanced-teams',
    question: 'How are pickup teams balanced?',
    answer:
      'When 6–15 players are checked in, the server splits them into two teams (up to 5 each) plus a waiting list, minimizing the difference in total player ratings.',
    keywords: ['balance', 'balanced', 'teams', 'split', 'fair', 'rating', 'waiting', 'waitlist'],
  },
  {
    id: 'ratings',
    question: 'How do ratings change after a game?',
    answer:
      'Recording a result updates ratings on the server with a zero-sum rule. Clients cannot edit their own rating directly.',
    keywords: ['rating', 'ratings', 'result', 'score', 'elo', 'update', 'zero-sum'],
  },
  {
    id: 'leaderboard',
    question: 'Where can I see the leaderboard?',
    answer:
      'After games are recorded, the group (and optionally facility) leaderboard lists players by rating so the community has a shared picture of level.',
    keywords: ['leaderboard', 'rank', 'ranking', 'standings', 'top'],
  },
  {
    id: 'box-scores',
    question: 'What personal stats are tracked?',
    answer:
      'After a game you can enter an NBA-app-style box score: at least points, plus rebounds and assists when provided. Stats are post-game, not live play-by-play.',
    keywords: ['stats', 'box', 'box-score', 'points', 'rebounds', 'assists', 'personal', 'history'],
  },
  {
    id: 'payments',
    question: 'Can I pay for a court rental in the app?',
    answer: 'No. This MVP tracks reservations and availability only. There is no Stripe, invoicing, or paid checkout.',
    keywords: ['pay', 'payment', 'stripe', 'rental', 'checkout', 'invoice', 'billing', 'money'],
  },
  {
    id: 'weather',
    question: 'Does weather affect bookings?',
    answer:
      'When the weather integration is configured, the calendar/availability view can show a weather advisory. Cancellations are still decided by staff and players.',
    keywords: ['weather', 'rain', 'forecast', 'cancel', 'call-off', 'outdoor'],
  },
  {
    id: 'contact',
    question: 'How can I ask a question that is not in the FAQ?',
    answer:
      'Use Ask more in this assistant. Your question is emailed to edenalon05@gmail.com with your reply address so someone can follow up.',
    keywords: ['contact', 'email', 'ask', 'help', 'support', 'question', 'human'],
  },
] as const;

const STOP_WORDS = new Set([
  'a',
  'an',
  'the',
  'is',
  'are',
  'was',
  'were',
  'do',
  'does',
  'did',
  'how',
  'what',
  'when',
  'where',
  'who',
  'why',
  'can',
  'i',
  'we',
  'you',
  'my',
  'our',
  'your',
  'to',
  'of',
  'for',
  'in',
  'on',
  'at',
  'and',
  'or',
  'with',
  'from',
  'about',
]);

export function normalizeFaqQuery(query: string): string {
  return query
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenize(normalized: string): string[] {
  if (!normalized) {
    return [];
  }
  return normalized
    .split(' ')
    .map((t) => t.trim())
    .filter((t) => t.length > 1 && !STOP_WORDS.has(t));
}

function scoreEntry(tokens: string[], normalizedQuery: string, entry: FaqEntry): number {
  if (tokens.length === 0) {
    return 0;
  }

  let score = 0;
  const questionNorm = normalizeFaqQuery(entry.question);
  const keywordSet = new Set(entry.keywords.map((k) => k.toLowerCase()));

  for (const token of tokens) {
    if (keywordSet.has(token)) {
      score += 3;
    } else if (questionNorm.includes(token)) {
      score += 2;
    } else if (entry.answer.toLowerCase().includes(token)) {
      score += 1;
    }
  }

  // Bonus when the whole normalized query is a near paraphrase / substring of the FAQ question.
  if (normalizedQuery.length >= 8 && questionNorm.includes(normalizedQuery)) {
    score += 5;
  }

  return score;
}

/**
 * Rank curated FAQ entries for a user question. Returns only entries above threshold.
 */
export function matchFaq(
  query: string,
  entries: readonly FaqEntry[] = DEFAULT_FAQ_ENTRIES,
  options: FaqMatchOptions = {},
): FaqMatchResult {
  const threshold = options.threshold ?? 2;
  const limit = options.limit ?? 3;
  const normalized = normalizeFaqQuery(query);
  const tokens = tokenize(normalized);

  if (tokens.length === 0) {
    return { status: 'no_match', matches: [] };
  }

  const scored: FaqMatch[] = [];
  for (const entry of entries) {
    const score = scoreEntry(tokens, normalized, entry);
    if (score >= threshold) {
      scored.push({ entry, score });
    }
  }

  scored.sort((a, b) => b.score - a.score || a.entry.id.localeCompare(b.entry.id));
  const matches = scored.slice(0, Math.max(1, limit));

  if (matches.length === 0) {
    return { status: 'no_match', matches: [] };
  }
  return { status: 'matched', matches };
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_QUESTION_LEN = 5;
const MAX_QUESTION_LEN = 2000;
const MAX_NAME_LEN = 120;

/**
 * Validate the "ask more" payload before sending email (pure; no I/O).
 */
export function validateAssistantAskInput(body: unknown): AssistantAskValidation {
  if (typeof body !== 'object' || body === null) {
    return { ok: false, code: 'INVALID_BODY', message: 'Request body must be a JSON object' };
  }
  const record = body as Record<string, unknown>;

  const questionRaw = typeof record.question === 'string' ? record.question.trim() : '';
  const replyEmailRaw = typeof record.replyEmail === 'string' ? record.replyEmail.trim() : '';
  const nameRaw = typeof record.name === 'string' ? record.name.trim() : '';

  if (questionRaw.length < MIN_QUESTION_LEN) {
    return {
      ok: false,
      code: 'QUESTION_TOO_SHORT',
      message: `Question must be at least ${String(MIN_QUESTION_LEN)} characters`,
    };
  }
  if (questionRaw.length > MAX_QUESTION_LEN) {
    return {
      ok: false,
      code: 'QUESTION_TOO_LONG',
      message: `Question must be at most ${String(MAX_QUESTION_LEN)} characters`,
    };
  }
  if (!EMAIL_RE.test(replyEmailRaw) || replyEmailRaw.length > 254) {
    return { ok: false, code: 'INVALID_EMAIL', message: 'A valid replyEmail is required' };
  }
  if (nameRaw.length > MAX_NAME_LEN) {
    return {
      ok: false,
      code: 'NAME_TOO_LONG',
      message: `Name must be at most ${String(MAX_NAME_LEN)} characters`,
    };
  }

  return {
    ok: true,
    value: {
      question: questionRaw,
      replyEmail: replyEmailRaw.toLowerCase(),
      name: nameRaw.length > 0 ? nameRaw : null,
    },
  };
}
