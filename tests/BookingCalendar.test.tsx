import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { BookingCalendar } from '../src/components/BookingCalendar';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock('react', async () => {
  const actual = await vi.importActual<typeof import('react')>('react');
  return {
    ...actual,
    useEffect: () => {
      // Skip client data loading in the smoke render.
    },
  };
});

describe('BookingCalendar', () => {
  it('renders the calendar heading and create form landmark', () => {
    const html = renderToStaticMarkup(<BookingCalendar />);
    expect(html).toMatch(/<h1[^>]*>Court calendar<\/h1>/);
    expect(html).toContain('Create booking');
    expect(html).toContain('Book court');
  });
});
