/**
 * Pure weather advisory helpers for outdoor court bookings (spec-v2 §2.2 / §2.4).
 * No I/O — services fetch forecasts; this module decides whether to warn.
 */

export type WeatherHourPoint = {
  /** ISO-8601 timestamp for the hour. */
  time: string;
  /** Precipitation probability 0–100 (percent). */
  precipitationProbability: number;
  /** Temperature in Celsius. */
  temperatureC: number;
  /** Wind speed in km/h (optional). */
  windSpeedKmh?: number;
};

export type WeatherAdvisoryLevel = 'none' | 'caution' | 'severe';

export type WeatherAdvisory = {
  level: WeatherAdvisoryLevel;
  /** Short UI-facing summary; empty when level is none. */
  message: string;
  /** Codes for tests / analytics. */
  reasons: WeatherAdvisoryReason[];
};

export type WeatherAdvisoryReason = 'HIGH_PRECIPITATION' | 'EXTREME_HEAT' | 'FREEZING' | 'HIGH_WIND';

/** Defaults chosen for outdoor pickup: rain likely, heat/cold discomfort, gusty wind. */
export const WEATHER_THRESHOLDS = {
  precipCautionPercent: 50,
  precipSeverePercent: 80,
  heatCautionC: 32,
  heatSevereC: 38,
  freezeCautionC: 2,
  freezeSevereC: -2,
  windCautionKmh: 40,
  windSevereKmh: 60,
} as const;

export type WeatherAdvisoryOptions = {
  /** When false, never advise (indoor courts). Default true. */
  outdoor?: boolean;
  thresholds?: Partial<typeof WEATHER_THRESHOLDS>;
};

/**
 * Evaluate hour points that overlap a booking window and return the worst advisory.
 * Empty points → none. Indoor (`outdoor: false`) → none.
 */
export function evaluateWeatherAdvisory(
  points: readonly WeatherHourPoint[],
  options: WeatherAdvisoryOptions = {},
): WeatherAdvisory {
  if (options.outdoor === false) {
    return { level: 'none', message: '', reasons: [] };
  }
  if (points.length === 0) {
    return { level: 'none', message: '', reasons: [] };
  }

  const t = { ...WEATHER_THRESHOLDS, ...options.thresholds };
  const reasons = new Set<WeatherAdvisoryReason>();
  const state: { level: WeatherAdvisoryLevel } = { level: 'none' };

  for (const point of points) {
    const precip = point.precipitationProbability;
    if (precip >= t.precipSeverePercent) {
      reasons.add('HIGH_PRECIPITATION');
      state.level = 'severe';
    } else if (precip >= t.precipCautionPercent) {
      reasons.add('HIGH_PRECIPITATION');
      if (state.level === 'none') {
        state.level = 'caution';
      }
    }

    if (point.temperatureC >= t.heatSevereC) {
      reasons.add('EXTREME_HEAT');
      state.level = 'severe';
    } else if (point.temperatureC >= t.heatCautionC) {
      reasons.add('EXTREME_HEAT');
      if (state.level === 'none') {
        state.level = 'caution';
      }
    }

    if (point.temperatureC <= t.freezeSevereC) {
      reasons.add('FREEZING');
      state.level = 'severe';
    } else if (point.temperatureC <= t.freezeCautionC) {
      reasons.add('FREEZING');
      if (state.level === 'none') {
        state.level = 'caution';
      }
    }

    const wind = point.windSpeedKmh;
    if (typeof wind === 'number') {
      if (wind >= t.windSevereKmh) {
        reasons.add('HIGH_WIND');
        state.level = 'severe';
      } else if (wind >= t.windCautionKmh) {
        reasons.add('HIGH_WIND');
        if (state.level === 'none') {
          state.level = 'caution';
        }
      }
    }
  }

  if (state.level === 'none') {
    return { level: 'none', message: '', reasons: [] };
  }

  return {
    level: state.level,
    message: buildAdvisoryMessage(state.level, [...reasons]),
    reasons: [...reasons],
  };
}

function buildAdvisoryMessage(level: Exclude<WeatherAdvisoryLevel, 'none'>, reasons: WeatherAdvisoryReason[]): string {
  const bits: string[] = [];
  if (reasons.includes('HIGH_PRECIPITATION')) {
    bits.push('rain likely');
  }
  if (reasons.includes('EXTREME_HEAT')) {
    bits.push('extreme heat');
  }
  if (reasons.includes('FREEZING')) {
    bits.push('freezing temperatures');
  }
  if (reasons.includes('HIGH_WIND')) {
    bits.push('high wind');
  }
  const detail = bits.length > 0 ? bits.join(', ') : 'poor conditions';
  if (level === 'severe') {
    return `Severe outdoor weather advisory: ${detail}. Consider rescheduling.`;
  }
  return `Outdoor weather caution: ${detail}. Check conditions before you play.`;
}

/**
 * Keep hour points whose hour interval intersects [startsAt, endsAt).
 * Half-open, matching reservation conflict rules.
 */
export function filterPointsForWindow(
  points: readonly WeatherHourPoint[],
  startsAt: Date,
  endsAt: Date,
): WeatherHourPoint[] {
  const startMs = startsAt.getTime();
  const endMs = endsAt.getTime();
  if (!(startMs < endMs)) {
    return [];
  }

  return points.filter((point) => {
    const hourStart = new Date(point.time).getTime();
    if (Number.isNaN(hourStart)) {
      return false;
    }
    const hourEnd = hourStart + 60 * 60 * 1000;
    return hourStart < endMs && hourEnd > startMs;
  });
}
