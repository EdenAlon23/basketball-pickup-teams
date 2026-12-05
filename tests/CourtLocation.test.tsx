import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { CourtLocation } from '../src/components/CourtLocation';

describe('CourtLocation', () => {
  it('renders an Open in Maps link when maps links are provided', () => {
    const html = renderToStaticMarkup(
      <CourtLocation
        name="Court A"
        locationNotes="North park"
        isOutdoor
        maps={{
          openUrl: 'https://www.google.com/maps/search/?api=1&query=Court+A',
          embedUrl: null,
          query: 'Court A',
        }}
      />,
    );
    expect(html).toContain('Court A');
    expect(html).toContain('outdoor');
    expect(html).toContain('Open in Maps');
    expect(html).toContain('https://www.google.com/maps/search/');
  });
});
