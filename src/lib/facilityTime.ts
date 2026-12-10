/**
 * Display formatting for facility times (spec v2.1 D9, criterion 2.5.22).
 *
 * Timestamps are stored in UTC; every time a user sees is shown in the facility's zone,
 * not the device's, so a 20:00 booking reads 20:00 on any phone and across the DST switch.
 * Locale is fixed (en-GB, 24-hour) so output does not depend on the browser either.
 */
export const FACILITY_TIME_ZONE = 'Asia/Jerusalem';

const LOCALE = 'en-GB';

// Formatters are built once: Intl construction is the expensive part, format() is cheap.
const timeFormatter = new Intl.DateTimeFormat(LOCALE, {
  timeZone: FACILITY_TIME_ZONE,
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

const dayFormatter = new Intl.DateTimeFormat(LOCALE, {
  timeZone: FACILITY_TIME_ZONE,
  day: 'numeric',
  month: 'short',
});

const weekdayFormatter = new Intl.DateTimeFormat(LOCALE, {
  timeZone: FACILITY_TIME_ZONE,
  weekday: 'short',
});

function toDate(value: string | Date): Date {
  return value instanceof Date ? value : new Date(value);
}

/** "20:00" */
export function formatFacilityTime(value: string | Date): string {
  return timeFormatter.format(toDate(value));
}

/** "16 Dec" */
export function formatFacilityDay(value: string | Date): string {
  return dayFormatter.format(toDate(value));
}

/** "Tue 15 Dec, 20:05" */
export function formatFacilityDateTime(value: string | Date): string {
  const date = toDate(value);
  return `${weekdayFormatter.format(date)} ${formatFacilityDay(date)}, ${formatFacilityTime(date)}`;
}
