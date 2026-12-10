/**
 * Time utilities
 */

const shortDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: '2-digit', year: 'numeric' });

/** Anything parseDate understands: an ISO date or date-time string, a timestamp, or a Date. */
export type DateInput = string | number | Date;

/**
 * Parse a date, reading date-only strings ("2025-11-05") as local midnight.
 *
 * `new Date("2025-11-05")` reads them as UTC midnight, which is the evening before
 * anywhere west of UTC, so the displayed day would be one early.
 */
export function parseDate(value: DateInput): Date {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? new Date(`${value}T00:00:00`)
    : new Date(value);
}

/** Format a date like "Nov 05, 2025" (see parseDate for what it accepts). */
export function formatShortDate(value: DateInput): string {
  return shortDate.format(parseDate(value));
}

/**
 * Human-readable time between two dates, e.g. "2 days".
 * @param date the earlier date
 * @param recentDate the later date (default: now)
 */
export function timeSince(date: Date, recentDate: Date = new Date()): string {
  if (isNaN(date.getTime()) || isNaN(recentDate.getTime())) return "unknown time";
  const seconds = Math.floor((recentDate.getTime() - date.getTime()) / 1000);

  let interval = Math.floor(seconds / 31536000);
  if (interval > 1) {
    return interval + " years";
  }

  interval = Math.floor(seconds / 2592000);
  if (interval > 1) {
    return interval + " months";
  }

  interval = Math.floor(seconds / 86400);
  if (interval > 1) {
    return interval + " days";
  }

  interval = Math.floor(seconds / 3600);
  if (interval > 1) {
    return interval + " hours";
  }

  interval = Math.floor(seconds / 60);
  if (interval > 1) {
    return interval + " minutes";
  }

  return Math.floor(seconds) + " seconds";
}
