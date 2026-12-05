import type { Court } from '@/db/schema';
import { resolveCourtMapsLinks } from '@/services/googleMaps';

export type CourtDto = {
  id: string;
  name: string;
  locationNotes: string | null;
  isOutdoor: boolean;
  placeId: string | null;
  latitude: number | null;
  longitude: number | null;
  active: boolean;
  maps: {
    openUrl: string;
    embedUrl: string | null;
    query: string;
  } | null;
};

export function parseCoordText(raw: string | null | undefined): number | null {
  if (raw === null || raw === undefined || raw.trim() === '') {
    return null;
  }
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;
}

export function formatCoordText(value: number | null | undefined): string | null {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return null;
  }
  return String(value);
}

export function toCourtDto(row: Court): CourtDto {
  const latitude = parseCoordText(row.latitude);
  const longitude = parseCoordText(row.longitude);
  const mapsResult = resolveCourtMapsLinks({
    name: row.name,
    locationNotes: row.locationNotes,
    placeId: row.placeId,
    latitude,
    longitude,
  });

  return {
    id: row.id,
    name: row.name,
    locationNotes: row.locationNotes,
    isOutdoor: row.isOutdoor,
    placeId: row.placeId,
    latitude,
    longitude,
    active: row.active,
    maps: mapsResult.ok ? mapsResult.links : null,
  };
}
