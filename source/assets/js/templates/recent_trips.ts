import { html } from '../modules/utils/html.ts';
import { limitChars } from '../modules/utils/text.ts';
import type { RelatedTab } from './recent_articles.ts';

export interface RelatedTrips {
  types: RelatedTab[];
  trips: { title: string; text_class: string; border_class: string }[];
  /** the selected trip; missing when the category has none */
  trip_info?: { url: string; image: string; title: string; date_published: string; summary: string };
}

const NAV_CLASS = 'related-top-nav tw-text-sm tw-no-underline tw-transition-[color,background-color,border-color,opacity] hover:tw-opacity-50 focus-visible:tw-opacity-50 active:tw-opacity-80 tw-rounded tw-py-1 tw-px-2 tw-mb-2 tw-mx-1 tw-inline-block tw-text-white';
const READ_MORE_CLASS = 'tw-rounded-full tw-font-bold tw-text-light-red hover:tw-text-white focus-visible:tw-text-white hover:tw-bg-light-red focus-visible:tw-bg-light-red tw-no-underline tw-border tw-border-solid tw-transition-transform tw-duration-[250ms] tw-ease-out hover:tw-scale-105 focus-visible:tw-scale-105 active:tw-scale-90 tw-py-1 tw-px-4 tw-inline-block tw-inline-flex tw-items-center tw-my-4';

/**
 * Related trips on a trip report: category tabs, a title list, and the selected trip's card.
 */
export default function recentTrips({ types, trips, trip_info }: RelatedTrips) {
  return html`
<div class="tw-text-center tw-my-4">
  ${types.map(t => html`<span data-type="${t.type}" class="${NAV_CLASS} ${t.bg_class} tw-cursor-pointer">${t.type}</span>`)}
  <a href="/trips" class="${NAV_CLASS} tw-bg-silver tw-cursor-pointer">all trips</a>
</div>
${trip_info ? html`
<div class="tw-float-left ns:tw-w-[45%] tw-w-full">
  <ul class="tw-list-none tw-pl-0 tw-mb-8">
    ${trips.map(trip => html`
    <li data-trip="${trip.title}" class="related-side-nav tw-cursor-pointer tw-py-2 tw-px-2 ${trip.text_class} hover:tw-text-light-red tw-border-0 tw-border-l-4 tw-border-solid ${trip.border_class} hover:tw-border-light-red tw-transition-colors tw-duration-100 tw-text-base">
      ${trip.title}
    </li>`)}
  </ul>
</div>
<div class="ns:tw-w-[55%] tw-w-full tw-float-right tw-px-2 tw-py-4">
  <div class="tw-px-4 l:tw-px-0 tw-flex">
    <a href="${trip_info.url}">
      <img src="${trip_info.image}" class="tw-float-left tw-transition-transform tw-duration-[250ms] tw-ease-out hover:tw-scale-105 focus-visible:tw-scale-105 active:tw-scale-90 tw-block tw-shadow-4" alt="${trip_info.title}" loading="lazy">
    </a>
    <footer class="tw-text-gray tw-text-sm tw-w-3/5 tw-text-center tw-font-normal tw-px-4 tw-py-8">
      <time class="tw-my-2" datetime="2022-04-16">${trip_info.date_published}</time>
      <br />
      <a class="${READ_MORE_CLASS}" href="${trip_info.url}">
        Read More
        <svg class="tw-w-4" data-icon="chevronRight" viewBox="0 0 32 32" style="fill:currentcolor">
          <title>chevronRight icon</title>
          <path d="M12 1 L26 16 L12 31 L8 27 L18 16 L8 5 z"></path>
        </svg>
      </a>
    </footer>
  </div>
  <section class="tw-clear-both tw-text-base tw-font-light tw-mb-4 tw-leading-normal tw-text-mid-gray">
    <p>${limitChars(trip_info.summary, 120)}</p>
  </section>
</div>` : html`
<div class="tw-p-8 tw-text-center tw-text-silver tw-m-4 tw-border tw-border-solid tw-border-light-gray">No Related Trips. Try A Different Category.</div>`}
<div class="tw-clear-both"></div>`;
}
