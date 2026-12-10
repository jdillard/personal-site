/**
 * Thin wrapper around fetch() for JSON GET requests.
 *
 * fetch() only rejects on network failure; a 404 or 500 still resolves. This
 * throws on non-2xx so callers' .catch()/try blocks behave like they did with
 * axios, and parses the body so callers get the JSON directly.
 */

export class HttpError extends Error {
  constructor(response, body) {
    super(`HTTP ${response.status} for ${response.url}`);
    this.name = 'HttpError';
    this.status = response.status;
    // parsed JSON error body, if the server sent one
    this.body = body;
  }
}

/**
 * @param {string} url absolute or site-relative URL
 * @param {{params?: Record<string, string>} & RequestInit} [options]
 *   `params` are appended to the query string (and encoded); the rest goes to fetch()
 * @returns {Promise<any>} the parsed JSON body
 */
export async function getJSON(url, { params, ...init } = {}) {
  const target = new URL(url, window.location.href);
  for (const [key, value] of Object.entries(params || {})) {
    target.searchParams.set(key, value);
  }

  const response = await fetch(target, init);
  if (!response.ok) {
    const body = await response.json().catch(() => undefined);
    throw new HttpError(response, body);
  }
  return response.json();
}
