import {
  evaluateWeatherAdvisory,
  filterPointsForWindow,
  type WeatherAdvisory,
  type WeatherHourPoint,
} from '@/domain/weatherAdvisory';

export type WeatherProvider = 'open-meteo' | 'openweather';

export type WeatherConfig = {
  /** Preferred when set; Open-Meteo needs no key. */
  provider: WeatherProvider;
  openWeatherApiKey?: string;
  /** Facility fallback coordinates when a court has none. */
  defaultLatitude: number;
  defaultLongitude: number;
};

export type FetchForecastInput = {
  latitude: number;
  longitude: number;
  /** UTC day YYYY-MM-DD — fetches hourly for that calendar day. */
  day: string;
  startsAt?: Date;
  endsAt?: Date;
  outdoor?: boolean;
};

export type WeatherForecastResult =
  | {
      ok: true;
      provider: WeatherProvider;
      points: WeatherHourPoint[];
      advisory: WeatherAdvisory;
    }
  | { ok: false; code: 'NOT_CONFIGURED' | 'INVALID_INPUT' | 'FETCH_FAILED'; message: string };

function parseCoord(raw: string | undefined): number | null {
  if (raw === undefined || raw.trim() === '') {
    return null;
  }
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;
}

/**
 * Read weather env. Open-Meteo is preferred and needs only facility lat/lng.
 * OpenWeather activates when `WEATHER_PROVIDER=openweather` and `OPENWEATHER_API_KEY` is set.
 */
export function readWeatherConfig(env: Record<string, string | undefined> = process.env): WeatherConfig | null {
  const lat = parseCoord(env.FACILITY_LAT ?? env.NEXT_PUBLIC_FACILITY_LAT);
  const lng = parseCoord(env.FACILITY_LNG ?? env.NEXT_PUBLIC_FACILITY_LNG);
  if (lat === null || lng === null) {
    return null;
  }

  const requested = (env.WEATHER_PROVIDER ?? 'open-meteo').trim().toLowerCase();
  if (requested === 'openweather') {
    const key = env.OPENWEATHER_API_KEY?.trim() ?? '';
    if (!key) {
      return null;
    }
    return {
      provider: 'openweather',
      openWeatherApiKey: key,
      defaultLatitude: lat,
      defaultLongitude: lng,
    };
  }

  return {
    provider: 'open-meteo',
    defaultLatitude: lat,
    defaultLongitude: lng,
  };
}

export function resolveForecastCoordinates(
  court: { latitude?: number | null; longitude?: number | null } | null | undefined,
  config: WeatherConfig,
): { latitude: number; longitude: number } {
  if (
    court &&
    typeof court.latitude === 'number' &&
    typeof court.longitude === 'number' &&
    Number.isFinite(court.latitude) &&
    Number.isFinite(court.longitude)
  ) {
    return { latitude: court.latitude, longitude: court.longitude };
  }
  return { latitude: config.defaultLatitude, longitude: config.defaultLongitude };
}

async function fetchOpenMeteo(lat: number, lng: number, day: string): Promise<WeatherHourPoint[]> {
  const url = new URL('https://api.open-meteo.com/v1/forecast');
  url.searchParams.set('latitude', String(lat));
  url.searchParams.set('longitude', String(lng));
  url.searchParams.set('hourly', 'temperature_2m,precipitation_probability,wind_speed_10m');
  url.searchParams.set('timezone', 'UTC');
  url.searchParams.set('start_date', day);
  url.searchParams.set('end_date', day);

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Open-Meteo HTTP ${String(response.status)}`);
  }
  const data: unknown = await response.json();
  return parseOpenMeteoHourly(data);
}

export function parseOpenMeteoHourly(data: unknown): WeatherHourPoint[] {
  if (typeof data !== 'object' || data === null || !('hourly' in data)) {
    return [];
  }
  const hourly = (data as Record<string, unknown>).hourly;
  if (typeof hourly !== 'object' || hourly === null) {
    return [];
  }
  const hourlyRecord = hourly as Record<string, unknown>;
  const times = hourlyRecord.time;
  const temps = hourlyRecord.temperature_2m;
  const precip = hourlyRecord.precipitation_probability;
  const wind = hourlyRecord.wind_speed_10m;
  if (!Array.isArray(times) || !Array.isArray(temps) || !Array.isArray(precip)) {
    return [];
  }

  const points: WeatherHourPoint[] = [];
  for (let i = 0; i < times.length; i += 1) {
    const timeRaw: unknown = times[i];
    const tempRaw: unknown = temps[i];
    const precipRaw: unknown = precip[i];
    if (typeof timeRaw !== 'string' || typeof tempRaw !== 'number' || typeof precipRaw !== 'number') {
      continue;
    }
    const normalized = /Z$|[+-]\d{2}:?\d{2}$/.test(timeRaw) ? timeRaw : `${timeRaw}Z`;
    const parsed = new Date(normalized);
    if (Number.isNaN(parsed.getTime())) {
      continue;
    }
    const point: WeatherHourPoint = {
      time: parsed.toISOString(),
      precipitationProbability: precipRaw,
      temperatureC: tempRaw,
    };
    const windRaw: unknown = Array.isArray(wind) ? wind[i] : undefined;
    if (typeof windRaw === 'number') {
      point.windSpeedKmh = windRaw;
    }
    points.push(point);
  }
  return points;
}

async function fetchOpenWeather(lat: number, lng: number, apiKey: string, day: string): Promise<WeatherHourPoint[]> {
  const url = new URL('https://api.openweathermap.org/data/2.5/forecast');
  url.searchParams.set('lat', String(lat));
  url.searchParams.set('lon', String(lng));
  url.searchParams.set('units', 'metric');
  url.searchParams.set('appid', apiKey);

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`OpenWeather HTTP ${String(response.status)}`);
  }
  const data: unknown = await response.json();
  return parseOpenWeatherForecast(data, day);
}

export function parseOpenWeatherForecast(data: unknown, day: string): WeatherHourPoint[] {
  if (typeof data !== 'object' || data === null || !('list' in data)) {
    return [];
  }
  const list = (data as Record<string, unknown>).list;
  if (!Array.isArray(list)) {
    return [];
  }

  const points: WeatherHourPoint[] = [];
  for (const entry of list) {
    if (typeof entry !== 'object' || entry === null) {
      continue;
    }
    const record = entry as Record<string, unknown>;
    const dt = record.dt;
    if (typeof dt !== 'number') {
      continue;
    }
    const time = new Date(dt * 1000).toISOString();
    if (!time.startsWith(day)) {
      continue;
    }
    const main = record.main;
    const temp =
      typeof main === 'object' && main !== null && typeof (main as Record<string, unknown>).temp === 'number'
        ? ((main as Record<string, unknown>).temp as number)
        : null;
    if (temp === null) {
      continue;
    }
    const popRaw = record.pop;
    const pop = typeof popRaw === 'number' ? Math.round(popRaw * 100) : 0;
    const windObj = record.wind;
    const windSpeed =
      typeof windObj === 'object' && windObj !== null ? (windObj as Record<string, unknown>).speed : undefined;
    const speed = typeof windSpeed === 'number' ? windSpeed * 3.6 : undefined;
    const point: WeatherHourPoint = {
      time,
      precipitationProbability: pop,
      temperatureC: temp,
    };
    if (typeof speed === 'number') {
      point.windSpeedKmh = speed;
    }
    points.push(point);
  }
  return points;
}

/**
 * Fetch hourly forecast and attach a domain advisory.
 * Returns NOT_CONFIGURED when facility coords (and OpenWeather key if selected) are missing.
 */
export async function fetchWeatherForecast(
  input: FetchForecastInput,
  config: WeatherConfig | null = readWeatherConfig(),
): Promise<WeatherForecastResult> {
  if (!config) {
    return {
      ok: false,
      code: 'NOT_CONFIGURED',
      message:
        'Weather is not configured. Set FACILITY_LAT and FACILITY_LNG (Open-Meteo). For OpenWeather also set WEATHER_PROVIDER=openweather and OPENWEATHER_API_KEY.',
    };
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.day)) {
    return { ok: false, code: 'INVALID_INPUT', message: 'day must be YYYY-MM-DD' };
  }
  if (!Number.isFinite(input.latitude) || !Number.isFinite(input.longitude)) {
    return { ok: false, code: 'INVALID_INPUT', message: 'latitude and longitude must be finite numbers' };
  }

  try {
    let points: WeatherHourPoint[];
    if (config.provider === 'openweather') {
      const key = config.openWeatherApiKey ?? '';
      points = await fetchOpenWeather(input.latitude, input.longitude, key, input.day);
    } else {
      points = await fetchOpenMeteo(input.latitude, input.longitude, input.day);
    }

    const windowed =
      input.startsAt && input.endsAt ? filterPointsForWindow(points, input.startsAt, input.endsAt) : points;
    const advisory = evaluateWeatherAdvisory(windowed.length > 0 ? windowed : points, {
      outdoor: input.outdoor !== false,
    });

    return { ok: true, provider: config.provider, points: windowed.length > 0 ? windowed : points, advisory };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Weather fetch failed';
    return { ok: false, code: 'FETCH_FAILED', message };
  }
}
