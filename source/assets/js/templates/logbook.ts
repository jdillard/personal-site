import { html } from '../modules/utils/html.ts';

export interface Tick {
  url: string;
  route: string;
  rating: string;
  type: string;
  style: string;
  date: string;
}

const CELL = 'ns:tw-py-2 tw-py-1 ns:tw-px-4 tw-px-1';
const HEAD = `tw-text-left tw-uppercase tw-font-semibold ${CELL}`;

/**
 * Logbook table of the selected routes.
 */
export default function logbook(routesByRating: Record<string, Tick[]>) {
  const routes = Object.values(routesByRating).flat();

  return html`
<h2 class="tw-text-center">Selected Routes</h2>
<table class="tw-border-collapse tw-border-spacing-0 tw-border tw-border-solid tw-rounded tw-border-black/10 tw-mx-auto tw-py-2 tw-px-4 ns:tw-text-sm tw-text-xs">
  <tbody>
    <tr class="odd:tw-bg-light-gray ">
      <th class="${HEAD}">Route</th>
      <th class="${HEAD}">Rating</th>
      <th class="${HEAD}">Type</th>
      <th class="${HEAD}">Style</th>
      <th class="${HEAD}">Date</th>
    </tr>
    ${routes.map(route => html`
    <tr class="odd:tw-bg-light-gray ">
      <td class="${CELL}">${route.url
        ? html`<a class="tw-no-underline fancy-link tw-relative tw-text-black/70 hover:tw-text-light-red focus-visible:tw-text-light-red" href="${route.url}" target="_blank">${route.route}</a>`
        : route.route}</td>
      <td class="${CELL}">${route.rating}</td>
      <td class="${CELL}">${route.type}</td>
      <td class="${CELL}">${route.style === 'Unknown'
        ? html`<span class="tw-text-xs tw-rounded-full tw-border tw-border-solid tw-px-2 tw-py-1 tw-inline-block tw-bg-washed-red tw-text-red">${route.style}</span>`
        : route.style}</td>
      <td class="${CELL}">${route.date}</td>
    </tr>`)}
  </tbody>
</table>
<hr id="hr-1" class="tw-max-w-64 tw-my-8 tw-opacity-70 tw-border-0 tw-border-t tw-border-solid tw-border-light-red tw-text-light-red tw-bg-light-red">`;
}
