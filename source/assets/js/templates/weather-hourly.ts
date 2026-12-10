import { html } from '../modules/utils/html.ts';

export interface HourlyCell {
  /** "00"-"23" in the crag's time zone */
  hour: string;
  isDaytime: boolean;
  border_class: string;
  /** icon file name, without .svg */
  svg: string;
  shortForecast: string;
  /** null when there's no forecast for that hour */
  temperature: number | null;
}

const SIZE = 'ns:tw-text-sm tw-text-xl tw-px-1 tw-pt-2 tw-pb-0 tw-leading-normal tw-flex tw-flex-col';

/**
 * Hourly strip for one day (24 entries; hours with no data have temperature null).
 */
export default function weatherHourly(hours: readonly HourlyCell[]) {
  return html`${hours.map(h => html`
  <div class="tw-text-center" style="flex:1;">
    <div class="tw-flex tw-items-stretch tw-justify-center tw-flex-row ns:tw-flex-col">
      ${h.isDaytime
        ? html`<div class="tw-text-mid-gray tw-border-0 tw-border-b-4 tw-border-solid ${h.border_class} ${SIZE}">`
        : html`<div class="tw-text-white tw-border-0 tw-border-b-4 tw-border-solid ${h.border_class} tw-bg-mid-gray ${SIZE}">`}
        <div class="tw-text-xs tw-mb-1">${h.hour}</div>
        <div class="tw-relative ns:tw-w-4/5 tw-w-[90%] tw-mx-auto">
          <img class="tw-relative tw-top-0 tw-left-0" alt="${h.shortForecast}" title="${h.shortForecast}" src="/assets/images/svg/${h.svg}.svg#full" />
        </div>
        <div class="ns:tw-py-2 tw-text-xs">${h.temperature != null ? html`${h.temperature}&deg;` : html`&mdash;`}</div>
      </div>
    </div>
  </div>`)}`;
}
