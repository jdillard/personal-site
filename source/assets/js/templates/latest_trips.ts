import { html } from '../modules/utils/html.ts';

export interface TripCard {
  url: string;
  title: string;
  image: string;
}

const CARD_SHADOW = 'tw-shadow-[4px_4px_8px_0_rgba(0,0,0,0.2)]';

/**
 * Home page "latest trips" photo grid.
 */
export default function latestTrips(trips: readonly TripCard[]) {
  return html`
<div class="tw-grid tw-grid-cols-3 tw-gap-y-6 tw-justify-items-center tw-mt-8">
  ${trips.map(trip => html`
  <a href="${trip.url}" class="tw-relative tw-inline-block tw-overflow-hidden tw-rounded-lg ${CARD_SHADOW} tw-group">
    <img src="${trip.image}" class="tw-block tw-p-1 tw-border tw-border-solid tw-border-black/10 tw-transition-all tw-duration-300 group-hover:tw-brightness-50" alt="${trip.title}" loading="lazy">
    <div class="tw-absolute tw-inset-0 tw-flex tw-items-center tw-justify-center tw-p-2 tw-opacity-0 group-hover:tw-opacity-100 tw-transition-opacity tw-duration-300">
      <span class="tw-text-white tw-text-center tw-font-bold tw-leading-tight tw-px-2">${trip.title}</span>
    </div>
  </a>`)}
</div>
<div class="tw-py-5 tw-px-3 tw-text-center tw-border tw-border-light-gray tw-text-black/70 tw-bg-near-white ${CARD_SHADOW} tw-mt-6 tw-mb-3 ns:tw-mx-2 tw-mx-0">
  <a href="/trips" class="tw-font-bold tw-text-mid-gray">Read More Trip Reports</a>
</div>`;
}
