/**
 * Text utilities
 */

/**
 * Trim text to whole words within `limit` characters, adding "…" if anything was cut.
 * @param {string} text
 * @param {number} limit - maximum length before the ellipsis
 * @returns {string}
 */
export function limitChars(text, limit) {
  if (typeof text !== 'string') return '';

  let result = '';
  for (const word of text.split(/\s+/)) {
    const next = result ? result + ' ' + word : word;
    if (next.length > limit) break;
    result = next;
  }

  return result + (result.length < text.length ? '…' : '');
}
