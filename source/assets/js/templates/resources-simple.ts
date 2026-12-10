import { html } from '../modules/utils/html.ts';

export interface ResourceLink {
  url: string;
  title: string;
  desc: string;
}

/**
 * Get Involved list on a trip report.
 */
export default function resourcesSimple(items: readonly ResourceLink[]) {
  return html`
<ul class="tw-list-none tw-pl-0">
  ${items.map(item => html`
  <li class="tw-py-2 tw-text-base">
    <a class="ns:tw-flex tw-items-center tw-no-underline tw-text-black/70 hover:tw-text-light-red focus-visible:tw-text-light-red" href="${item.url}">
      <span class="ns:tw-py-0 tw-py-1 tw-block tw-mr-4">${item.title}</span>
      <time class="tw-text-sm tw-text-gray tw-block tw-truncate tw-min-w-0"> ${item.desc}...</time>
    </a>
  </li>`)}
</ul>`;
}
