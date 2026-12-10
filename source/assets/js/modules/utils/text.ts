/**
 * Text utilities
 */

/**
 * Trim text to whole words within `limit` characters, adding "…" if anything was cut.
 * Anything that isn't a string (e.g. a missing field) gives "".
 * @param limit maximum length before the ellipsis
 */
export function limitChars(text: string | null | undefined, limit: number): string {
  if (typeof text !== 'string') return '';

  let result = '';
  for (const word of text.split(/\s+/)) {
    const next = result ? result + ' ' + word : word;
    if (next.length > limit) break;
    result = next;
  }

  return result + (result.length < text.length ? '…' : '');
}
