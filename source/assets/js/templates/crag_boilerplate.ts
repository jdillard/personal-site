import { html } from '../modules/utils/html.ts';

export interface CragShell {
  number: number;
  name: string;
  /** [longitude, latitude] */
  coordinates: [number, number];
  mountainProject: string;
  note: string;
}

/**
 * Empty shell for one crag's weather; weather.js fills in observations, precipitation and forecasts by id.
 */
export default function cragBoilerplate(crag: CragShell) {
  const n = crag.number;
  return html`
<div id="crag-${n}" data-crag="${n}" class="crag-weather tw-text-xs tw-bg-white tw-border tw-border-solid tw-border-moon-gray tw-shadow-4">
  <div id="overview-${n}" class="tw-border-0 tw-border-l-8 tw-border-solid">
    <div class="tw-flex tw-flex-col ns:tw-flex-row tw-p-4">
      <div class="ns:tw-pr-4 tw-mb-2 ns:tw-mb-0 tw-w-full ns:tw-w-2/5">
        <a class="tw-font-sans ns:tw-py-0 tw-my-0 tw-font-bold ns:tw-text-2xl tw-text-xl tw-leading-normal tw-no-underline tw-relative fancy-link hover:tw-text-light-red focus-visible:tw-text-light-red tw-text-black/70" href="https://forecast.weather.gov/MapClick.php?lat=${crag.coordinates[1]}&lon=${crag.coordinates[0]}">${crag.name}</a> <a href="${crag.mountainProject}"><img class="tw-w-4 tw-ml-2" alt="Mountain Project" title="Mountain Project" src="/assets/images/svg/mountain-project-logo.svg"></a>
      </div>
      <div class="tw-mb-2 ns:tw-mb-0 tw-w-full ns:tw-w-3/5">
        <div class="tw-text-mid-gray tw-py-2 tw-px-4 tw-leading-normal tw-border tw-border-solid tw-border-light-gray tw-bg-near-white">${crag.note}</div>
      </div>
    </div>
    <div id="observation-${n}" class="tw-flex tw-flex-col ns:tw-flex-row tw-px-4 tw-pb-4">
      <div class="tw-w-full ns:tw-w-2/5 ns:tw-ml-2 ns:tw-my-0 tw-my-2 tw-text-mid-gray tw-leading-normal tw-border tw-border-solid tw-border-light-gray">
        <div class="tw-text-center tw-bg-mid-gray tw-text-white">Past Precipitation</div>
        <svg class="tw-flow-root" id="precip-${n}" width="300" height="65"></svg>
        <div class="tw-float-left tw-w-1/2 tw-px-2 tw-text-center tw-border-0 tw-border-t tw-border-solid tw-border-light-gray"><span id="precip-total-${n}"></span></div>
        <div class="tw-float-right tw-w-1/2 tw-px-2 tw-text-center tw-border-0 tw-border-l tw-border-t tw-border-solid tw-border-light-gray"><span id="precip-period-${n}"></span></div>
      </div>
      <div class="tw-w-full ns:tw-w-[30%] ns:tw-ml-4 tw-text-mid-gray tw-leading-normal tw-border tw-border-solid tw-border-light-gray">
        <div class="tw-text-center tw-bg-mid-gray tw-text-white">Forecast</div>
        <div class="tw-p-2 tw-flow-root tw-border-0 tw-border-b tw-border-solid tw-border-light-gray" style="min-height:6em">
          <strong>Start Date:</strong> <span id="forecast-start-${n}"></span><br />
          <strong>End Date:</strong> <span id="forecast-end-${n}"></span><br />
        </div>
        <div class="tw-float-left tw-w-full tw-px-2 tw-text-center"><span id="last-forecast-${n}"></span></div>
      </div>
    </div>
  </div>
  <div id="forecast-${n}"></div>
</div>
<hr id="hr-${n}" class="tw-max-w-64 tw-my-8 tw-opacity-70 tw-border-0 tw-border-t tw-border-solid tw-border-light-red tw-text-light-red tw-bg-light-red">`;
}
