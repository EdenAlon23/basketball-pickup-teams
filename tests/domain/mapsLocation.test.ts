import { describe, expect, it } from 'vitest';
import { buildMapsLinks, buildMapsQuery, hasMappableLocation } from '../../src/domain/mapsLocation';

describe('buildMapsQuery', () => {
  it('prefers coordinates, then place id, then notes + name', () => {
    expect(
      buildMapsQuery({
        name: 'Court A',
        latitude: 32.08,
        longitude: 34.78,
        placeId: 'ChIJtest',
        locationNotes: 'Tel Aviv',
      }),
    ).toBe('32.08,34.78');

    expect(
      buildMapsQuery({
        name: 'Court A',
        placeId: 'ChIJtest',
        locationNotes: 'Tel Aviv',
      }),
    ).toBe('place_id:ChIJtest');

    expect(buildMapsQuery({ name: 'Court A', locationNotes: 'North wing' })).toBe('Court A North wing');
    expect(buildMapsQuery({ name: 'Court A' })).toBe('Court A');
  });
});

describe('buildMapsLinks', () => {
  it('builds an open URL without requiring an API key', () => {
    const links = buildMapsLinks({ name: 'Court A', locationNotes: 'Park' });
    expect(links.openUrl).toContain('https://www.google.com/maps/search/');
    expect(links.openUrl).toContain(encodeURIComponent('Court A Park'));
    expect(links.embedUrl).toBeNull();
  });

  it('builds an embed URL when an API key is present', () => {
    const links = buildMapsLinks({ name: 'Court A', placeId: 'ChIJabc' }, { apiKey: 'maps-key' });
    expect(links.embedUrl).toContain('https://www.google.com/maps/embed/v1/place');
    expect(links.embedUrl).toContain('key=maps-key');
    expect(links.embedUrl).toContain('q=place_id%3A');
    expect(links.embedUrl).toContain(encodeURIComponent('ChIJabc'));
    expect(links.openUrl).toContain('query_place_id=');
  });
});

describe('hasMappableLocation', () => {
  it('is true when name or richer location data exists', () => {
    expect(hasMappableLocation({ name: 'Court A' })).toBe(true);
    expect(hasMappableLocation({ name: '', locationNotes: 'Somewhere' })).toBe(true);
    expect(hasMappableLocation({ name: '', placeId: 'ChIJ' })).toBe(true);
    expect(hasMappableLocation({ name: '', latitude: 1, longitude: 2 })).toBe(true);
    expect(hasMappableLocation({ name: '   ' })).toBe(false);
  });
});
