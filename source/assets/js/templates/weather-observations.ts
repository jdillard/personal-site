import { html } from '../modules/utils/html.ts';

export interface Observations {
  curr_temp: string;
  curr_heat_index: string | null;
  curr_wind_chill: string | null;
  curr_wind: string | null;
  curr_humidity: string | null;
  sunrise: string;
  sunset: string;
  /** e.g. "12 minutes" */
  curr_timestamp: string;
  distance: string;
}

/**
 * "Currently" panel for one crag's nearest station.
 * The curr_* values are formatted strings, or null when the station didn't report them.
 */
export default function weatherObservations(obs: Observations) {
  return html`
<div class="tw-w-full ns:tw-w-[30%] tw-text-mid-gray tw-leading-normal tw-border tw-border-solid tw-border-light-gray">
  <div class="tw-flex tw-flex-col">
    <div class="tw-text-center tw-bg-mid-gray tw-text-white">Currently</div>
    <div class="tw-p-2 tw-flow-root tw-border-0 tw-border-b tw-border-solid tw-border-light-gray" style="min-height:6em">
      <strong>Temp:</strong> ${obs.curr_temp}&deg;F
      ${obs.curr_heat_index && html`(feels like ${obs.curr_heat_index}&deg;F)`}
      ${obs.curr_wind_chill && html`(feels like ${obs.curr_wind_chill}&deg;F)`}
      <br />
      ${obs.curr_wind && html`<strong>Wind:</strong> ${obs.curr_wind}&nbsp;&nbsp;`}
      ${obs.curr_humidity && html`<strong>Humidity:</strong> ${obs.curr_humidity}%`}
      <br />
      <strong>Sunrise:</strong> ${obs.sunrise}&nbsp;&nbsp;<strong>Sunset:</strong> ${obs.sunset}
    </div>
    <div class="tw-flex tw-flex-row tw-items-center">
      <div class="tw-self-center tw-px-2 tw-text-center" style="flex:1">${obs.curr_timestamp} ago</div>
      <div class="tw-self-center tw-px-2 tw-text-center tw-border-0 tw-border-l tw-border-solid tw-border-light-gray tw-whitespace-nowrap" style="flex:1">${obs.distance} miles away</div>
    </div>
  </div>
</div>`;
}
