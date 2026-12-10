import { html, raw } from '../modules/utils/html.ts';

/** One day: the daytime period, plus the following night's when there is one. */
export interface ForecastDay {
  /** YYYY-MM-DD in the crag's time zone */
  date: string;
  /** weekday name */
  name: string;
  day_border_class: string;
  temperature: number;
  icon_split: boolean;
  icon_left: string;
  icon_right?: string | null;
  shortForecast: string;
  icon_text: string;
  night_temperature?: number | null;
  night_icon_split?: boolean;
  night_icon_left?: string;
  night_icon_right?: string | null;
  night_icon_text?: string;
}

export interface Forecast {
  crag_index: number;
  border_class: string;
  periods: ForecastDay[];
}

const ICON = 'tw-w-16 tw-top-0 tw-left-0';

/** One weather icon, or two halves overlaid when the period changes partway through. */
const icon = (split: boolean | undefined, left: string | undefined, right: string | null | undefined, label: string) => split
  ? html`
    <embed class="tw-relative ${ICON}" src="/assets/images/svg/${left}.svg#left" />
    <embed class="tw-absolute ${ICON}" src="/assets/images/svg/${right}.svg#right" />`
  : html`
    <embed class="tw-relative ${ICON}" alt="${label}" title="${label}" src="/assets/images/svg/${left}.svg#full" />`;

/**
 * Seven-day forecast for one crag: a row of day names (desktop), then a column per day with
 * daytime and nighttime halves (each day name repeats above its column on phones).
 * icon_text / night_icon_text are markup built in weather.js (percentages joined by &rarr;), so they're inserted raw.
 */
export default function weatherForecasts({ crag_index, border_class, periods }: Forecast) {
  return html`
<div class="tw-flex tw-flex-col ns:tw-flex-row tw-border-0 tw-border-l-8 tw-border-solid tw-border-light-gray">
  ${periods.map((p, i) => html`
  <div class="tw-text-center" style="flex:1;">
    <div data-crag="${crag_index}" data-day="${i}" data-date="${p.date}" data-active="false" data-border="${p.day_border_class}" class="forecast-day ns:tw-block tw-hidden tw-cursor-pointer tw-font-sans tw-text-mid-gray tw-font-bold ns:tw-text-base tw-text-xl tw-border-0 tw-border-t tw-border-b-4 tw-border-solid tw-border-light-gray ${p.day_border_class} tw-py-2 hover:tw-text-light-red">${p.name}</div>
  </div>`)}
</div>
<div id="hourly-forecast-${crag_index}" class="hourly-forecast tw-hidden tw-flex-row tw-border-0 tw-border-l-8 tw-border-solid tw-border-light-gray tw-overflow-x-auto"></div>
<div class="tw-flex tw-flex-col ns:tw-flex-row tw-border-0 tw-border-l-8 tw-border-solid ${border_class}">
  ${periods.map((p, i) => html`
  <div class="tw-text-center" style="flex:1;">
    <div data-crag="${crag_index}" data-day="${i}" data-date="${p.date}" data-active="false" class="forecast-day ns:tw-hidden tw-cursor-pointer tw-font-sans tw-text-mid-gray tw-font-bold ns:tw-text-base tw-text-xl tw-border-0 tw-border-t tw-border-b tw-border-solid tw-border-light-gray tw-py-2 hover:tw-text-light-red">${p.name}</div>
    <div id="hourly-forecast-${crag_index}-${i}" class="hourly-forecast tw-hidden tw-flex-row tw-overflow-x-auto"></div>
    <div class="tw-flex tw-items-stretch tw-justify-center tw-flex-row ns:tw-flex-col">
      <div id="${crag_index}-daytime-${i}" class="daytime tw-text-mid-gray tw-bg-white ns:tw-text-sm tw-text-xl tw-px-2 tw-pt-2 tw-pb-0 tw-leading-normal tw-flex tw-flex-col tw-flex-auto tw-min-w-0 tw-min-h-0">
        <div class="tw-text-sm tw-font-bold tw-mb-1">${p.temperature}&deg;F</div>
        <div class="tw-relative ns:tw-w-3/5 tw-w-[30%] tw-mx-auto">${icon(p.icon_split, p.icon_left, p.icon_right, p.shortForecast)}</div>
        <div class="ns:tw-py-2 tw-text-xs">${raw(p.icon_text)}</div>
      </div>
      <div id="${crag_index}-nighttime-${i}" class="nighttime tw-bg-mid-gray tw-text-white ns:tw-text-sm tw-text-xl tw-p-2 tw-leading-normal tw-flex tw-flex-col tw-flex-auto tw-min-w-0 tw-min-h-0">
        ${p.night_temperature != null ? html`
        <div class="tw-text-sm tw-font-bold tw-mb-1">${p.night_temperature}&deg;F</div>
        <div class="tw-relative ns:tw-w-3/5 tw-w-[30%] tw-mx-auto">${icon(p.night_icon_split, p.night_icon_left, p.night_icon_right, p.shortForecast)}</div>
        <div class="ns:tw-py-2 tw-text-xs">${raw(p.night_icon_text)}</div>` : html`
        <div class="tw-text-sm tw-font-bold tw-mb-1">&dash;</div>
        <div class="tw-relative ns:tw-w-3/5 tw-w-[30%] tw-mx-auto">
          <embed class="tw-relative ${ICON}" src="/assets/images/svg/night_na.svg#full" />
        </div>
        <div class="ns:tw-py-2 tw-text-xs">&nbsp;</div>`}
      </div>
    </div>
  </div>`)}
</div>`;
}
