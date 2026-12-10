/**
 * Get Involved page: resources grouped by state or by trip type.
 * The page's #resource-nav items switch between the two (data-name="state" or "categories").
 * A URL hash (other than a year) opens the type view scrolled to it.
 */
import { getJSON } from './modules/utils/http.ts';
import { byId } from './modules/utils/dom.ts';
import type { Resource } from './types/feeds.ts';
import template, { type ResourceGroup } from './templates/resources.ts';

const urlHash = window.location.hash.substring(1);
const container = byId('resources');
let resources: Resource[] = [];
let categories: string[] = [];
// in first-seen order, unlike categories
let states: string[] = [];

/** One group per heading, listing the resources whose `field` includes it. */
function groups(headings: string[], field: 'states' | 'types'): ResourceGroup[] {
  return headings.map(heading => ({
    heading,
    slug: heading.replace(' ', '-'),
    data: resources.filter(r => r[field].includes(heading)).map(r => ({ title: r.name, url: r.url })),
  }));
}

function show(sort: string | null = 'state'): void {
  container.innerHTML = "";
  if (sort === 'state') {
    container.innerHTML = String(template(groups(states, 'states')));
  } else if (sort === 'categories') {
    container.innerHTML = String(template(groups(categories, 'types')));
    if (urlHash) document.getElementById(urlHash)?.scrollIntoView();
  }
}

getJSON<Resource[]>('/assets/json/get-involved.json').then(data => {
  resources = data;
  categories = [...new Set(data.flatMap(r => r.types))].sort();
  states = [...new Set(data.flatMap(r => r.states))];
  show(!urlHash || urlHash.startsWith("20") ? 'state' : 'categories');
});

for (const item of byId('resource-nav').getElementsByClassName("nav-item")) {
  (item as HTMLElement).onclick = () => show(item.getAttribute('data-name'));
}
