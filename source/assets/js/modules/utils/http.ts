/**
 * Thin wrapper around fetch() for JSON GET requests.
 *
 * fetch() only rejects on network failure; a 404 or 500 still resolves. This
 * throws on non-2xx so callers' .catch()/try blocks behave like they did with
 * axios, and parses the body so callers get the JSON directly.
 */

export class HttpError extends Error {
  readonly status: number;
  /** parsed JSON error body, if the server sent one */
  readonly body: unknown;

  constructor(response: Response, body: unknown) {
    super(`HTTP ${response.status} for ${response.url}`);
    this.name = 'HttpError';
    this.status = response.status;
    this.body = body;
  }
}

export interface GetJSONOptions extends RequestInit {
  /** appended to the query string (and encoded) */
  params?: Record<string, string | number>;
}

/**
 * @param url absolute or site-relative URL
 * @param options `params` go in the query string; the rest goes to fetch()
 * @returns the parsed JSON body. T is what the caller expects it to be; nothing checks it at runtime.
 */
export async function getJSON<T = unknown>(url: string, { params, ...init }: GetJSONOptions = {}): Promise<T> {
  const target = new URL(url, window.location.href);
  for (const [key, value] of Object.entries(params ?? {})) {
    target.searchParams.set(key, String(value));
  }

  const response = await fetch(target, init);
  if (!response.ok) {
    const body: unknown = await response.json().catch(() => undefined);
    throw new HttpError(response, body);
  }
  return response.json() as Promise<T>;
}
