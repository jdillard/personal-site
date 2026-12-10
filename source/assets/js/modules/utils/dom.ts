/**
 * DOM helpers
 */

/**
 * getElementById for elements the page always has. Throws with the id in the message
 * instead of returning null, so a missing element fails clearly at the lookup.
 */
export function byId<T extends HTMLElement = HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`#${id} not found`);
  return el as T;
}
