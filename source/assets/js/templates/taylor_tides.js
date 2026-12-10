import { html } from '../modules/utils/html.js';

/** One day: weekday and date on the left, its dry low-tide windows on the right. */
const day = ({ weekday, date, lowtides }) => html`
<div class="tw-flex tw-flex-col ns:tw-flex-row tw-items-center tw-py-4 tw-max-w-64 tw-mx-auto">
  <div class="tw-w-2/5 tw-font-bold tw-text-center tw-float-left">
    <div class="tw-text-4xl">${weekday}</div>
    <div class="tw-text-2xl">${date}</div>
  </div>
  <div class="tw-w-3/5 tw-text-xl tw-font-bold tw-float-right">
    ${lowtides.map(tide => html`<div class="tw-bg-lightest-blue tw-p-1 tw-my-1 tw-text-center">${tide.streak}</div>`)}
  </div>
  <div class="tw-clear-both"></div>
</div>`;

/**
 * Taylor slackline tide windows, this week and next.
 * @param {{thisweek: {weekday: string, date: string, lowtides: {streak: string}[]}[], nextweek: {weekday: string, date: string, lowtides: {streak: string}[]}[]}} weeks
 */
export default function taylorTides({ thisweek, nextweek }) {
  return html`
<div class="tw-w-full ns:tw-w-1/2 tw-float-left">
  <h2 class="tw-text-center">This Week</h2>
  ${thisweek.map(day)}
</div>
<div class="tw-w-full ns:tw-w-1/2 tw-float-right">
  <h2 class="tw-text-center">Next Week</h2>
  ${nextweek.map(day)}
</div>
<div class="tw-clear-both"></div>`;
}
