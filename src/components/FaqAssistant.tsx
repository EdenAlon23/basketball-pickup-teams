'use client';

import { useState } from 'react';
import { DEFAULT_FAQ_ENTRIES, matchFaq, type FaqMatch } from '@/domain/faq';

type AskState = 'idle' | 'sending' | 'sent' | 'error';

/** Mobile-first FAQ assistant: curated answers + email escalation. */
export function FaqAssistant() {
  const [query, setQuery] = useState('');
  const [matches, setMatches] = useState<FaqMatch[] | null>(null);
  const [searched, setSearched] = useState(false);

  const [askOpen, setAskOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [replyEmail, setReplyEmail] = useState('');
  const [name, setName] = useState('');
  const [askState, setAskState] = useState<AskState>('idle');
  const [askError, setAskError] = useState<string | null>(null);

  function onSearch(event: { preventDefault(): void }) {
    event.preventDefault();
    const result = matchFaq(query);
    setMatches(result.matches);
    setSearched(true);
    if (result.status === 'no_match') {
      setAskOpen(true);
      setQuestion(query.trim());
    }
  }

  function showBrowseAll() {
    setQuery('');
    setSearched(false);
    setMatches(DEFAULT_FAQ_ENTRIES.map((entry) => ({ entry, score: 0 })));
  }

  async function onAsk(event: { preventDefault(): void }) {
    event.preventDefault();
    setAskState('sending');
    setAskError(null);

    try {
      const response = await fetch('/api/assistant/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question,
          replyEmail,
          name: name.trim() || undefined,
        }),
      });
      const payload: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        let message = 'Could not send your question.';
        if (typeof payload === 'object' && payload !== null && 'error' in payload) {
          const errorField: unknown = Reflect.get(payload, 'error');
          if (typeof errorField === 'string') {
            message = errorField;
          }
        }
        setAskState('error');
        setAskError(message);
        return;
      }
      setAskState('sent');
    } catch {
      setAskState('error');
      setAskError('Network error — try again in a moment.');
    }
  }

  const list = matches;

  return (
    <div className="assistant">
      <header className="calendar-header page-header">
        <p className="eyebrow">Help</p>
        <h1>FAQ assistant</h1>
        <p>
          Answers come from a curated facility and pickup FAQ. If you need more, email edenalon05@gmail.com from the
          form below.
        </p>
      </header>

      <form className="stack-form interact-surface" onSubmit={onSearch} aria-label="Search FAQ">
        <label className="field">
          <span>Ask a question</span>
          <input
            type="search"
            name="faq-query"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
            }}
            placeholder="e.g. How do I book a court?"
            autoComplete="off"
            enterKeyHint="search"
          />
        </label>
        <div className="app-nav">
          <button type="submit">Search FAQ</button>
          <button type="button" className="ghost" onClick={showBrowseAll}>
            Browse all
          </button>
        </div>
      </form>

      {searched && list && list.length === 0 ? (
        <p className="banner muted-banner" role="status">
          No FAQ match. Use Ask more to email the facility contact.
        </p>
      ) : null}

      {list && list.length > 0 ? (
        <section className="panel" aria-label="FAQ answers">
          <h2>{searched ? 'Suggested answers' : 'All FAQ topics'}</h2>
          <ul className="faq-list">
            {list.map(({ entry }) => (
              <li key={entry.id}>
                <h3>{entry.question}</h3>
                <p>{entry.answer}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="panel">
        <h2>Ask more</h2>
        <p className="muted">
          Still stuck? Send a question to edenalon05@gmail.com. We will reply to the email you provide.
        </p>
        {!askOpen ? (
          <button
            type="button"
            className="ghost"
            onClick={() => {
              setAskOpen(true);
            }}
          >
            Open email form
          </button>
        ) : askState === 'sent' ? (
          <p className="banner success" role="status">
            Sent. Check your inbox for a reply from the facility contact.
          </p>
        ) : (
          <form
            className="stack-form interact-surface"
            onSubmit={(event) => {
              void onAsk(event);
            }}
            aria-label="Email a further question"
          >
            {askError ? (
              <p className="banner error" role="alert">
                {askError}
              </p>
            ) : null}
            <label className="field">
              <span>Your question</span>
              <textarea
                name="question"
                rows={4}
                required
                minLength={5}
                maxLength={2000}
                value={question}
                onChange={(event) => {
                  setQuestion(event.target.value);
                }}
              />
            </label>
            <label className="field">
              <span>Reply email</span>
              <input
                type="email"
                name="replyEmail"
                required
                autoComplete="email"
                value={replyEmail}
                onChange={(event) => {
                  setReplyEmail(event.target.value);
                }}
              />
            </label>
            <label className="field">
              <span>Name (optional)</span>
              <input
                type="text"
                name="name"
                maxLength={120}
                autoComplete="name"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                }}
              />
            </label>
            <button type="submit" disabled={askState === 'sending'}>
              {askState === 'sending' ? 'Sending…' : 'Send by email'}
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
