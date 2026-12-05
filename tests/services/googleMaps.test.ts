import { describe, expect, it } from 'vitest';
import { readGoogleMapsConfig, resolveCourtMapsLinks } from '../../src/services/googleMaps';

describe('readGoogleMapsConfig', () => {
  it('reads the public Maps key when present', () => {
    expect(readGoogleMapsConfig({})).toEqual({ apiKey: null });
    expect(readGoogleMapsConfig({ NEXT_PUBLIC_GOOGLE_MAPS_API_KEY: 'browser-key' })).toEqual({
      apiKey: 'browser-key',
    });
  });
});

describe('resolveCourtMapsLinks', () => {
  it('returns links for a named court without an embed key', () => {
    const result = resolveCourtMapsLinks({ name: 'Court A', locationNotes: 'Park' }, { apiKey: null });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.links.openUrl).toContain('google.com/maps');
      expect(result.links.embedUrl).toBeNull();
    }
  });

  it('rejects empty location input', () => {
    const result = resolveCourtMapsLinks({ name: '   ' }, { apiKey: null });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.code).toBe('NO_LOCATION');
    }
  });
});
