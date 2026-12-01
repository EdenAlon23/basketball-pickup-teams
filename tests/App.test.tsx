import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { App } from '../src/App';

// Smoke test for the scaffold (roadmap stage 1): the shell renders without a browser.
// Product behaviour is tested from the spec in later stages.
describe('App shell', () => {
  it('renders the product name as the page heading', () => {
    const html = renderToStaticMarkup(<App />);
    expect(html).toMatch(/<h1[^>]*>Pickup Teams<\/h1>/);
  });

  it('renders a main landmark for the page content', () => {
    const html = renderToStaticMarkup(<App />);
    expect(html).toContain('<main');
  });
});
