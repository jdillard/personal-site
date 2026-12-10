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

/** querySelector for elements that must be there; throws with the selector if one isn't. */
export function find<T extends Element = HTMLElement>(root: ParentNode, selector: string): T {
  const el = root.querySelector<T>(selector);
  if (!el) throw new Error(`${selector} not found`);
  return el;
}
