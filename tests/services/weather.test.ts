import { describe, expect, it } from 'vitest';
import {
  parseOpenMeteoHourly,
  parseOpenWeatherForecast,
  readWeatherConfig,
  resolveForecastCoordinates,
  fetchWeatherForecast,
} from '../../src/services/weather';

describe('readWeatherConfig', () => {
  it('returns null without facility coordinates', () => {
    expect(readWeatherConfig({})).toBeNull();
    expect(readWeatherConfig({ FACILITY_LAT: '32.08' })).toBeNull();
  });

  it('defaults to Open-Meteo when lat/lng are set', () => {
    expect(
      readWeatherConfig({
        FACILITY_LAT: '32.08',
        FACILITY_LNG: '34.78',
      }),
    ).toEqual({
      provider: 'open-meteo',
      defaultLatitude: 32.08,
      defaultLongitude: 34.78,
    });
  });

  it('requires OpenWeather key when that provider is selected', () => {
    expect(
      readWeatherConfig({
        FACILITY_LAT: '32.08',
        FACILITY_LNG: '34.78',
        WEATHER_PROVIDER: 'openweather',
      }),
    ).toBeNull();

    expect(
      readWeatherConfig({
        FACILITY_LAT: '32.08',
        FACILITY_LNG: '34.78',
        WEATHER_PROVIDER: 'openweather',
        OPENWEATHER_API_KEY: 'ow-key',
      }),
    ).toMatchObject({ provider: 'openweather', openWeatherApiKey: 'ow-key' });
  });
});

describe('resolveForecastCoordinates', () => {
  const config = {
    provider: 'open-meteo' as const,
    defaultLatitude: 1,
    defaultLongitude: 2,
  };

  it('prefers court coordinates then falls back to facility defaults', () => {
    expect(resolveForecastCoordinates({ latitude: 10, longitude: 20 }, config)).toEqual({
      latitude: 10,
      longitude: 20,
    });
    expect(resolveForecastCoordinates({ latitude: null, longitude: null }, config)).toEqual({
      latitude: 1,
      longitude: 2,
    });
  });
});

describe('parseOpenMeteoHourly', () => {
  it('maps hourly arrays into weather points', () => {
    const points = parseOpenMeteoHourly({
      hourly: {
        time: ['2026-12-05T18:00'],
        temperature_2m: [21.5],
        precipitation_probability: [70],
        wind_speed_10m: [12],
      },
    });
    expect(points).toHaveLength(1);
    expect(points[0]?.precipitationProbability).toBe(70);
    expect(points[0]?.temperatureC).toBe(21.5);
    expect(points[0]?.windSpeedKmh).toBe(12);
    expect(points[0]?.time).toBe('2026-12-05T18:00:00.000Z');
  });
});

describe('parseOpenWeatherForecast', () => {
  it('filters list entries to the requested UTC day', () => {
    const points = parseOpenWeatherForecast(
      {
        list: [
          {
            dt: Date.parse('2026-12-05T18:00:00.000Z') / 1000,
            main: { temp: 24 },
            pop: 0.6,
            wind: { speed: 5 },
          },
          {
            dt: Date.parse('2026-12-06T18:00:00.000Z') / 1000,
            main: { temp: 20 },
            pop: 0.1,
          },
        ],
      },
      '2026-12-05',
    );
    expect(points).toHaveLength(1);
    expect(points[0]?.precipitationProbability).toBe(60);
    expect(points[0]?.windSpeedKmh).toBeCloseTo(18);
  });
});

describe('fetchWeatherForecast', () => {
  it('returns NOT_CONFIGURED when config is null', async () => {
    const result = await fetchWeatherForecast({ latitude: 32, longitude: 34, day: '2026-12-05' }, null);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.code).toBe('NOT_CONFIGURED');
    }
  });
});
