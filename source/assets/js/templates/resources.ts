import { html } from '../modules/utils/html.ts';

export interface ResourceGroup {
  slug: string;
  heading: string;
  /** desc is optional: the Get Involved page lists titles only */
  data: { url: string; desc?: string; title: string }[];
}

/**
 * Get Involved page: a heading per state or category, each with described links.
 */
export default function resources(groups: readonly ResourceGroup[]) {
  return html`
<div class="entry">
  ${groups.map(group => html`
  <h2 id="${group.slug}" class="ns:tw-text-2xl tw-text-xl">${group.heading}</h2>
  <ul class="tw-list-none tw-pl-0">
    ${group.data.map(item => html`
    <li class="tw-py-1 ns:tw-text-xl tw-text-base">
      <a class="ns:tw-flex tw-items-center tw-no-underline tw-text-black/70 hover:tw-text-light-red focus-visible:tw-text-light-red" href="${item.url}">
        <time class="ns:tw-text-base tw-text-sm tw-text-gray tw-block tw-whitespace-nowrap tw-mr-4">${item.desc}</time>
        <span class="ns:tw-py-0 tw-py-1 tw-leading-normal tw-block">${item.title}</span>
      </a>
    </li>`)}
  </ul>`)}
</div>`;
}
