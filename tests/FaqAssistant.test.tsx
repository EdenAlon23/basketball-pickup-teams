import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { FaqAssistant } from '../src/components/FaqAssistant';

describe('FaqAssistant', () => {
  it('renders the assistant heading and email escalation affordance', () => {
    const html = renderToStaticMarkup(<FaqAssistant />);
    expect(html).toMatch(/<h1[^>]*>FAQ assistant<\/h1>/);
    expect(html).toContain('edenalon05@gmail.com');
    expect(html).toContain('Open email form');
    expect(html).toContain('Search FAQ');
  });
});
