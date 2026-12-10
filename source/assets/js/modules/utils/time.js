/**
 * Time utilities
 */

const shortDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: '2-digit', year: 'numeric' });

/**
 * Parse a date, reading date-only strings ("2025-11-05") as local midnight.
 *
 * `new Date("2025-11-05")` reads them as UTC midnight, which is the evening before
 * anywhere west of UTC, so the displayed day would be one early.
 * @param {string|Date} value - ISO date or date-time string, or a Date
 * @returns {Date}
 */
export function parseDate(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? new Date(`${value}T00:00:00`)
    : new Date(value);
}

/**
 * Format a date like "Nov 05, 2025".
 * @param {string|Date} value - see parseDate
 * @returns {string}
 */
export function formatShortDate(value) {
  return shortDate.format(parseDate(value));
}

/**
 * Calculate human-readable time since a date
 * @param {Date} date - The past date to compare
 * @param {Date} recentDate - The reference date (default: now)
 * @returns {string} Human-readable time difference (e.g., "2 days")
 */
export function timeSince(date, recentDate = new Date()) {
  if (isNaN(date) || isNaN(recentDate)) return "unknown time";
  const seconds = Math.floor((recentDate - date) / 1000);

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
