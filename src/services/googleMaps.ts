import { buildMapsLinks, hasMappableLocation, type CourtLocationInput, type MapsLinks } from '@/domain/mapsLocation';

export type GoogleMapsConfig = {
  /** Browser-safe Embed / Maps JavaScript key (optional for open links). */
  apiKey: string | null;
};

export function readGoogleMapsConfig(env: Record<string, string | undefined> = process.env): GoogleMapsConfig {
  const apiKey = env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim() || env.GOOGLE_MAPS_API_KEY?.trim() || null;
  return { apiKey };
}

export type CourtMapsResult =
  { ok: true; links: MapsLinks; mappable: true } | { ok: false; code: 'NO_LOCATION'; message: string; mappable: false };

/**
 * Resolve Maps open/embed links for a court or facility location.
 * Works without an API key for the open URL; embed requires a key.
 */
export function resolveCourtMapsLinks(
  input: CourtLocationInput,
  config: GoogleMapsConfig = readGoogleMapsConfig(),
): CourtMapsResult {
  if (!hasMappableLocation(input)) {
    return {
      ok: false,
      code: 'NO_LOCATION',
      message: 'Court has no mappable location (name, notes, place id, or coordinates).',
      mappable: false,
    };
  }
  return {
    ok: true,
    mappable: true,
    links: buildMapsLinks(input, { apiKey: config.apiKey }),
  };
}
