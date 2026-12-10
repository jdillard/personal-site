/**
 * Shared navigation utilities
 */

/**
 * Toggle active state on navigation items
 * @param navItems nav items, each with a data-name
 * @param activeType the data-name value to mark as active
 * @param activeClass CSS class to toggle
 */
export function toggleActiveNav(navItems: Iterable<Element>, activeType: string | null, activeClass = 'tw-text-light-red'): void {
  for (const item of navItems) {
    const name = item.getAttribute('data-name');
    item.classList.toggle(activeClass, name === activeType);
  }
}

/**
 * Set up click listeners on nav items
 * @param handler receives the clicked item's data-name
 */
export function setupNavListeners(navItems: Iterable<HTMLElement>, handler: (name: string | null) => void): void {
  for (const item of navItems) {
    item.onclick = () => handler(item.getAttribute('data-name'));
  }
}
