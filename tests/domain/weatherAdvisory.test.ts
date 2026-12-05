import { describe, expect, it } from 'vitest';
import * as fc from 'fast-check';
import {
  evaluateWeatherAdvisory,
  filterPointsForWindow,
  WEATHER_THRESHOLDS,
  type WeatherHourPoint,
} from '../../src/domain/weatherAdvisory';

const basePoint = (overrides: Partial<WeatherHourPoint> = {}): WeatherHourPoint => ({
  time: '2026-12-05T18:00:00.000Z',
  precipitationProbability: 10,
  temperatureC: 22,
  ...overrides,
});

describe('evaluateWeatherAdvisory', () => {
  it('returns none for empty points or indoor courts', () => {
    expect(evaluateWeatherAdvisory([])).toEqual({ level: 'none', message: '', reasons: [] });
    expect(evaluateWeatherAdvisory([basePoint({ precipitationProbability: 99 })], { outdoor: false })).toEqual({
      level: 'none',
      message: '',
      reasons: [],
    });
  });

  it('raises caution then severe for precipitation thresholds', () => {
    const caution = evaluateWeatherAdvisory([
      basePoint({ precipitationProbability: WEATHER_THRESHOLDS.precipCautionPercent }),
    ]);
    expect(caution.level).toBe('caution');
    expect(caution.reasons).toContain('HIGH_PRECIPITATION');
    expect(caution.message).toMatch(/caution/i);

    const severe = evaluateWeatherAdvisory([
      basePoint({ precipitationProbability: WEATHER_THRESHOLDS.precipSeverePercent }),
    ]);
    expect(severe.level).toBe('severe');
    expect(severe.message).toMatch(/severe/i);
  });

  it('flags heat, freeze, and wind', () => {
    expect(evaluateWeatherAdvisory([basePoint({ temperatureC: 39 })]).reasons).toContain('EXTREME_HEAT');
    expect(evaluateWeatherAdvisory([basePoint({ temperatureC: -3 })]).reasons).toContain('FREEZING');
    expect(evaluateWeatherAdvisory([basePoint({ windSpeedKmh: WEATHER_THRESHOLDS.windSevereKmh })]).level).toBe(
      'severe',
    );
  });

  it('takes the worst level across points (property)', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc
            .record({
              time: fc.constant('2026-12-05T18:00:00.000Z'),
              precipitationProbability: fc.integer({ min: 0, max: 100 }),
              temperatureC: fc.integer({ min: -20, max: 45 }),
              windSpeedKmh: fc.option(fc.integer({ min: 0, max: 100 }), { nil: undefined }),
            })
            .map(({ windSpeedKmh, ...rest }) => (typeof windSpeedKmh === 'number' ? { ...rest, windSpeedKmh } : rest)),
          { minLength: 1, maxLength: 8 },
        ),
        (points) => {
          const result = evaluateWeatherAdvisory(points);
          const hasSevere =
            points.some((p) => p.precipitationProbability >= WEATHER_THRESHOLDS.precipSeverePercent) ||
            points.some((p) => p.temperatureC >= WEATHER_THRESHOLDS.heatSevereC) ||
            points.some((p) => p.temperatureC <= WEATHER_THRESHOLDS.freezeSevereC) ||
            points.some((p) => {
              const wind = 'windSpeedKmh' in p ? p.windSpeedKmh : undefined;
              return typeof wind === 'number' && wind >= WEATHER_THRESHOLDS.windSevereKmh;
            });
          if (hasSevere) {
            expect(result.level).toBe('severe');
          }
          if (result.level === 'none') {
            expect(result.message).toBe('');
            expect(result.reasons).toEqual([]);
          }
        },
      ),
    );
  });
});

describe('filterPointsForWindow', () => {
  it('keeps hours that intersect the half-open booking window', () => {
    const points = [
      basePoint({ time: '2026-12-05T17:00:00.000Z' }),
      basePoint({ time: '2026-12-05T18:00:00.000Z' }),
      basePoint({ time: '2026-12-05T19:00:00.000Z' }),
    ];
    const startsAt = new Date('2026-12-05T18:00:00.000Z');
    const endsAt = new Date('2026-12-05T19:00:00.000Z');
    const filtered = filterPointsForWindow(points, startsAt, endsAt);
    expect(filtered.map((p) => p.time)).toEqual(['2026-12-05T18:00:00.000Z']);
  });

  it('returns empty for invalid ranges', () => {
    const startsAt = new Date('2026-12-05T19:00:00.000Z');
    const endsAt = new Date('2026-12-05T18:00:00.000Z');
    expect(filterPointsForWindow([basePoint()], startsAt, endsAt)).toEqual([]);
  });
});
