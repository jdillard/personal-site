import { html } from '../modules/utils/html.ts';

type Band = 'upper' | 'middle' | 'lower';

/** One forecast day: a danger name and 0-5 rating per band (upper_name, upper_num, ...). */
export type DangerDay = { short_day: string; valid_day: string; relative_day?: string } & { [K in `${Band}_name`]: string } & { [K in `${Band}_num`]: number };

export interface AvalancheReport {
  map_url: string;
  data: {
    offSeason?: boolean;
    expired?: boolean;
    url: string;
    name: string;
    published: string;
    expires: string;
    danger: DangerDay[];
  };
}

const RULE = html`<hr class="ns:tw-max-w-lg tw-max-w-64 tw-my-0 tw-border-0 tw-border-t-2 tw-border-solid tw-border-light-red tw-text-light-red tw-bg-light-red">`;
const BOX_CLASS = 'tw-p-4 tw-text-center tw-max-w-lg tw-mx-auto tw-border tw-border-solid tw-border-light-gray tw-text-black/70 tw-bg-near-white tw-shadow-5';
const CELL_CLASS = 'tw-border-4 tw-border-solid tw-border-white';

// one table row per elevation band, keyed by the field prefix in each day's danger data
const BANDS: { label: string; key: Band; rowClass: string }[] = [
  { label: 'Above', key: 'upper', rowClass: 'tw-bg-near-white' },
  { label: 'Near', key: 'middle', rowClass: 'tw-bg-light-gray' },
  { label: 'Below', key: 'lower', rowClass: 'tw-bg-moon-gray' }
];

/** Shown off-season and once the forecast has expired: just a pointer to the avalanche map. */
const mapLink = (mapUrl: string) => html`
${RULE}
<div class="tw-mt-4 tw-mb-8 ${BOX_CLASS}">
  <p class="tw-mt-2 tw-mb-2 tw-text-sm">No current avalanche forecast for this area. See this zone on the <a class="tw-text-light-red" href="${mapUrl}">avalanche map</a>.</p>
</div>`;

/**
 * Avalanche forecast on a trip report: danger by elevation band for each day.
 */
export default function avalancheReport({ map_url, data }: AvalancheReport) {
  // the Handlebars version used a loose `==` (ifEquals), so a missing offSeason also counts as off-season
  if (data.offSeason != false || data.expired) {
    return mapLink(map_url);
  }

  return html`
${RULE}<div class="tw-mt-4 tw-font-bold ns:tw-text-2xl tw-text-center tw-text-xl tw-text-black/70">Current Avalanche Danger</div>
<p class="tw-mt-2 tw-mb-8 tw-text-sm tw-text-center tw-text-gray tw-leading-normal">Today's forecast for this area, to help plan your own trip.</p>
<table class="ns:tw-text-base tw-text-sm tw-border-collapse tw-border-spacing-0 tw-text-black/70 tw-w-full ns:tw-w-4/5 tw-mx-auto">
  <thead class="tw-text-center">
    <tr>
      <td></td>
      ${data.danger.map(day => html`<td>${day.relative_day && html`<span class="tw-block tw-font-bold">${day.relative_day}</span>`}<span class="ns:tw-hidden">${day.short_day}</span><span class="tw-hidden ns:tw-inline">${day.valid_day}</span></td>`)}
    </tr>
  </thead>
  <tbody>
    ${BANDS.map(band => html`
    <tr class="${band.rowClass}">
      <td class="tw-font-bold ${CELL_CLASS} tw-py-4 tw-px-2 tw-text-center">${band.label}<span class="tw-block ns:tw-inline"> Treeline</span></td>
      ${data.danger.map(day => html`
      <td class="tw-text-center ${CELL_CLASS} tw-py-4 tw-px-1 ns:tw-px-4">
        <span class="tw-block">${day[`${band.key}_name`]}</span>
        <a href="${data.url}"><img class="tw-align-middle tw-w-12 ns:tw-w-auto" src="/assets/images/svg/avalanche-ratings/NAPADS_${day[`${band.key}_num`]}.svg" /></a>
      </td>`)}
    </tr>`)}
  </tbody>
</table>
<div class="tw-mt-8 tw-flex tw-flex-wrap tw-justify-center tw-gap-5">
  <a href="${map_url}" class="brutal-button">Map Layers</a>
  <a href="${data.url}" class="brutal-button brutal-button-secondary">Full Forecast</a>
</div>
<p class="tw-mt-8 tw-text-black/70 tw-text-sm tw-text-center tw-leading-normal"><span class="tw-block ns:tw-inline"><strong>Issued:</strong> ${data.published}</span> <span class="tw-block ns:tw-inline"><strong>Expires:</strong> ${data.expires}</span> <span class="tw-block ns:tw-inline"><strong>Provided By:</strong> <a class="tw-no-underline fancy-link tw-relative tw-text-light-red hover:tw-text-light-red focus-visible:tw-text-light-red" href="${data.url}">${data.name}</a></span></p>`;
}
