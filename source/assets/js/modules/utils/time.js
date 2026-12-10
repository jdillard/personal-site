/**
 * Time utilities
 */

const shortDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: '2-digit', year: 'numeric' });

/**
 * Format a date like "Nov 05, 2025".
 *
 * Date-only strings ("2025-11-05") are read as local midnight. `new Date("2025-11-05")`
 * would read them as UTC midnight, which is the evening before anywhere west of UTC.
 * @param {string|Date} value - ISO date or date-time string, or a Date
 * @returns {string}
 */
export function formatShortDate(value) {
  const date = typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? new Date(`${value}T00:00:00`)
    : new Date(value);
  return shortDate.format(date);
}

/**
 * Calculate human-readable time since a date
 * @param {Date} date - The past date to compare
 * @param {Date} recentDate - The reference date (default: now)
 * @returns {string} Human-readable time difference (e.g., "2 days")
 */
export function timeSince(date, recentDate = new Date()) {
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
