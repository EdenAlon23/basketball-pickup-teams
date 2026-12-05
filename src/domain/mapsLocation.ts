/**
 * Pure Google Maps / Places URL builders (spec-v2 §2.4).
 * No I/O — UI and API routes embed or link with these helpers.
 */

export type CourtLocationInput = {
  name: string;
  /** Free-form notes (address fragment, building, etc.). */
  locationNotes?: string | null;
  /** Google Place ID when known. */
  placeId?: string | null;
  latitude?: number | null;
  longitude?: number | null;
};

export type MapsLinks = {
  /** Deep link / share URL for Maps in a new tab. */
  openUrl: string;
  /** Embeddable iframe src when an API key is provided; null otherwise. */
  embedUrl: string | null;
  /** Human-readable query used for links. */
  query: string;
};

/**
 * Build a search query from court location fields.
 * Prefers place coordinates, then place id, then name + notes.
 */
export function buildMapsQuery(input: CourtLocationInput): string {
  const lat = input.latitude;
  const lng = input.longitude;
  if (typeof lat === 'number' && typeof lng === 'number' && Number.isFinite(lat) && Number.isFinite(lng)) {
    return `${String(lat)},${String(lng)}`;
  }
  const placeId = input.placeId?.trim();
  if (placeId) {
    return `place_id:${placeId}`;
  }
  const notes = input.locationNotes?.trim();
  if (notes) {
    return `${input.name} ${notes}`.trim();
  }
  return input.name.trim();
}

/**
 * Maps open + optional embed URLs.
 * Embed needs `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` (or any Maps Embed API key).
 */
export function buildMapsLinks(input: CourtLocationInput, options: { apiKey?: string | null } = {}): MapsLinks {
  const query = buildMapsQuery(input);
  const encoded = encodeURIComponent(query);

  const placeId = input.placeId?.trim();
  const lat = input.latitude;
  const lng = input.longitude;

  let openUrl: string;
  if (placeId) {
    openUrl = `https://www.google.com/maps/search/?api=1&query=${encoded}&query_place_id=${encodeURIComponent(placeId)}`;
  } else if (typeof lat === 'number' && typeof lng === 'number' && Number.isFinite(lat) && Number.isFinite(lng)) {
    openUrl = `https://www.google.com/maps/search/?api=1&query=${String(lat)}%2C${String(lng)}`;
  } else {
    openUrl = `https://www.google.com/maps/search/?api=1&query=${encoded}`;
  }

  const apiKey = options.apiKey?.trim() ?? '';
  let embedUrl: string | null = null;
  if (apiKey) {
    if (placeId) {
      embedUrl = `https://www.google.com/maps/embed/v1/place?key=${encodeURIComponent(apiKey)}&q=${encodeURIComponent(`place_id:${placeId}`)}`;
    } else {
      embedUrl = `https://www.google.com/maps/embed/v1/place?key=${encodeURIComponent(apiKey)}&q=${encoded}`;
    }
  }

  return { openUrl, embedUrl, query };
}

/** True when enough location data exists to show a map link. */
export function hasMappableLocation(input: CourtLocationInput): boolean {
  if (input.placeId?.trim()) {
    return true;
  }
  if (
    typeof input.latitude === 'number' &&
    typeof input.longitude === 'number' &&
    Number.isFinite(input.latitude) &&
    Number.isFinite(input.longitude)
  ) {
    return true;
  }
  if (input.locationNotes?.trim()) {
    return true;
  }
  return input.name.trim().length > 0;
}
