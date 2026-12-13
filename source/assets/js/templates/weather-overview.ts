import { html } from '../modules/utils/html.ts';

/** One day at a glance: its high and the higher chance of precipitation of the day and its night. */
export interface GlanceDay {
  /** YYYY-MM-DD in the crag's time zone; lines the day up under its column */
  date: string;
  /** short weekday, e.g. Sat */
  name: string;
  high: number;
  /** the night's low; null when the forecast ends before the night */
  low: number | null;
  /** percent, 0-100 */
  chance: number;
  /** day and night short forecasts, for the tooltip */
  summary: string;
}

export interface GlanceCrag {
  name: string;
  /** the crag's own weather page; missing on pages generated before it was added */
  page?: string;
  /** null when the page has no forecast for the crag */
  days: GlanceDay[] | null;
}

/**
 * Background per chance of precipitation: dry, possible, likely. Softer than the palette's
 * light-green, light-yellow and light-red so a mostly-dry table stays calm.
 */
export const chanceClass = (chance: number) =>
  chance >= 50 ? 'tw-bg-[#ffbdb2]' : chance >= 20 ? 'tw-bg-[#fdf3c4]' : 'tw-bg-[#ccf5e4]';

const LEGEND = [
  { label: 'Dry', chance: 0 },
  { label: 'Rain possible', chance: 20 },
  { label: 'Rain likely', chance: 50 },
];

/**
 * Metro page overview: a row per crag, its name linking to the crag's full weather page, with a
 * colored cell per forecast day.
 */
export default function weatherOverview(crags: GlanceCrag[]) {
  // Columns are the dates the forecasts cover; crags in other time zones can start a day off,
  // so each crag's days are placed by date and a missing one is left blank.
  const names = new Map<string, string>();
  crags.forEach(c => c.days?.forEach(d => names.set(d.date, d.name)));
  const columns = [...names.keys()].sort().slice(0, 7);

  // Tooltips sit above the cell; the outer columns anchor them to their edge so they stay on screen.
  const align = (i: number) => i < 2
    ? { box: 'tw-left-0', arrow: 'tw-left-4' }
    : i >= columns.length - 2
      ? { box: 'tw-right-0', arrow: 'tw-right-4' }
      : { box: 'tw-left-1/2 -tw-translate-x-1/2', arrow: 'tw-left-1/2 -tw-translate-x-1/2' };

  const tooltip = (d: GlanceDay, i: number) => html`
        <div role="tooltip" class="tw-invisible tw-opacity-0 group-hover:tw-visible group-hover:tw-opacity-100 group-focus:tw-visible group-focus:tw-opacity-100 tw-transition-opacity tw-duration-200 tw-pointer-events-none tw-absolute tw-z-10 tw-bottom-full tw-mb-2 ${align(i).box} tw-w-56 tw-p-2 tw-rounded tw-bg-mid-gray tw-text-white tw-text-sm tw-font-normal tw-text-left tw-leading-normal tw-shadow-4">
          <div class="tw-font-bold">${d.name} &middot; ${d.high}&deg;F${d.low != null ? html` <span class="tw-font-normal tw-text-white/80">/ ${d.low}&deg;F</span>` : ''}</div>
          <div>${d.summary}</div>
          <div class="tw-mt-1 tw-text-white/80">${d.chance}% chance of precipitation</div>
          <div class="tw-absolute tw-top-full ${align(i).arrow} tw-border-[5px] tw-border-solid tw-border-transparent tw-border-t-mid-gray"></div>
        </div>`;

  const cell = (d: GlanceDay | undefined, i: number) => d
    ? html`
      <div tabindex="0" aria-label="${d.name}: high ${d.high}°F${d.low != null ? `, low ${d.low}°F` : ''}, ${d.summary}, ${d.chance}% chance of precipitation" class="tw-group tw-relative tw-cursor-default tw-outline-none focus-visible:tw-ring-2 focus-visible:tw-ring-mid-gray tw-transition-[filter] group-hover/row:tw-brightness-95 tw-flex tw-items-center tw-justify-center tw-flex-1 tw-min-w-0 tw-text-center tw-py-2 tw-leading-snug tw-border-0 tw-border-l tw-border-solid tw-border-white ${chanceClass(d.chance)}">
        <div class="tw-tabular-nums">${d.high}&deg;</div>${tooltip(d, i)}
      </div>`
    : html`<div class="tw-flex-1 tw-min-w-0 tw-border-0 tw-border-l tw-border-solid tw-border-white tw-bg-near-white"></div>`;

  const row = (crag: GlanceCrag) => {
    const cells = crag.days
      ? columns.map((date, i) => cell(crag.days!.find(d => d.date === date), i))
      : html`<div class="tw-flex-1 tw-text-center tw-py-3 tw-text-gray">Forecast not available</div>`;
    const name = html`<div class="tw-flex tw-items-center ns:tw-w-1/3 tw-px-2 ns:tw-pr-3 tw-transition-colors group-hover/row:tw-bg-near-white tw-py-2 tw-font-sans tw-font-bold tw-text-base tw-leading-snug">${crag.page
      ? html`<a class="tw-no-underline fancy-link tw-relative tw-text-black/70 hover:tw-text-light-red focus-visible:tw-text-light-red" href="${crag.page}">${crag.name}</a>`
      : crag.name}</div>`;
    return html`
    <div class="tw-flex tw-flex-col ns:tw-flex-row tw-text-sm ns:tw-text-base tw-text-black/70 tw-mt-px tw-group/row">
      ${name}<div class="tw-flex tw-flex-1">${cells}</div>
    </div>`;
  };

  const header = html`
  <div class="tw-flex tw-pb-1 tw-text-sm ns:tw-text-base tw-font-bold tw-text-mid-gray">
    <div class="tw-hidden ns:tw-block ns:tw-w-1/3"></div>
    <div class="tw-flex tw-flex-1">${columns.map(date => html`<div class="tw-flex-1 tw-min-w-0 tw-text-center tw-border-0 tw-border-l tw-border-solid tw-border-transparent">${names.get(date)}</div>`)}</div>
  </div>`;

  // legend: a small key at the top right, above the day names
  const legend = html`
  <div class="tw-flex tw-justify-center ns:tw-justify-end tw-flex-wrap tw-gap-x-3 tw-gap-y-1 tw-mb-2 tw-text-sm tw-text-mid-gray">
    ${LEGEND.map(l => html`<span class="tw-inline-flex tw-items-center tw-gap-1"><span class="tw-inline-block tw-w-3 tw-h-3 ${chanceClass(l.chance)}"></span>${l.label}</span>`)}
  </div>`;

  return html`
<div class="tw-max-w-3xl tw-mx-auto">
  ${legend}
  ${header}
  ${crags.map(row)}
</div>`;
}
