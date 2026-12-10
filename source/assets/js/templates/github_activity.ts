import { html, raw } from '../modules/utils/html.ts';

export interface ActivityDay {
  date: string;
  data: {
    link: string;
    /** markup, see below */
    action: string;
    repo: { name: string };
  }[];
}

/**
 * Home page GitHub activity feed, grouped by day.
 * `action` is markup built in modules/github.js (with outside text escaped there), so it's inserted raw.
 */
export default function githubActivity(days: readonly ActivityDay[]) {
  if (!days.length) {
    return html`
<div class="entry">
  <div class="tw-m-2 tw-p-4 ns:tw-text-xl tw-text-base tw-border tw-border-solid tw-border-light-gray">
    <span class="ns:tw-py-0 tw-py-1 tw-font-bold tw-leading-normal">No recent activity.</span>
  </div>
</div>`;
  }

  return html`
<div class="entry">
  ${days.map(day => html`
  <div class="tw-my-8 tw-shadow-5 ns:tw-mx-2 tw-mx-0 tw-p-4 tw-border tw-border-solid tw-bg-white tw-border-light-gray tw-rounded-lg">
    <h4 class="tw-mt-1 tw-mb-1">
      <time class="tw-text-sm tw-block tw-mr-4">${day.date}</time>
    </h4>
    ${day.data.map(event => html`
    <a class="ns:tw-flex tw-items-center tw-no-underline tw-text-sm tw-text-black/70 hover:tw-text-light-red focus-visible:tw-text-light-red" href="${event.link}">
      <span class="ns:tw-py-0 tw-ml-4 tw-py-1 tw-leading-normal rslide tw-block">
        ${raw(event.action)} <strong>${event.repo.name}</strong>
      </span>
    </a>`)}
  </div>`)}
</div>`;
}
