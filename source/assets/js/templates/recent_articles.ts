import { html } from '../modules/utils/html.ts';

export interface RelatedTab {
  type: string;
  bg_class: string;
}

export interface RelatedArticles {
  types: RelatedTab[];
  items: { title: string; text_class: string; border_class: string }[];
  /** the selected article; missing when the category has none */
  item_info?: { date_published: string; summary: string; url: string };
}

const NAV_CLASS = 'related-top-nav tw-text-sm tw-no-underline tw-transition-[color,background-color,border-color,opacity] hover:tw-opacity-50 focus-visible:tw-opacity-50 active:tw-opacity-80 tw-rounded tw-py-1 tw-px-2 tw-mb-2 tw-mx-1 tw-inline-block tw-text-white';
const READ_MORE_CLASS = 'tw-rounded-full tw-font-bold tw-text-light-red hover:tw-text-white focus-visible:tw-text-white hover:tw-bg-light-red focus-visible:tw-bg-light-red tw-no-underline tw-border tw-border-solid tw-transition-transform tw-duration-[250ms] tw-ease-out hover:tw-scale-105 focus-visible:tw-scale-105 active:tw-scale-90 tw-py-1 tw-px-4 tw-inline-block tw-inline-flex tw-items-center tw-my-4';

/**
 * Related articles on a post: category tabs, a title list, and the selected article's summary.
 */
export default function recentArticles({ types, items, item_info }: RelatedArticles) {
  return html`
<div class="tw-text-center tw-my-4">
  ${types.map(t => html`<span data-type="${t.type}" class="${NAV_CLASS} ${t.bg_class} tw-cursor-pointer">${t.type}</span>`)}
  <a href="/blog" class="${NAV_CLASS} tw-bg-silver tw-cursor-pointer">all articles</a>
</div>
${item_info ? html`
<ul style="width: 45%;" class="tw-float-left tw-w-2/5 tw-list-none tw-pl-0">
  ${items.map(item => html`
  <li data-article="${item.title}" class="related-side-nav tw-cursor-pointer tw-py-2 tw-px-2 ${item.text_class} hover:tw-text-light-red tw-border-0 tw-border-l-4 tw-border-solid ${item.border_class} hover:tw-border-light-red tw-transition-colors tw-duration-100 tw-text-base">
    ${item.title}
  </li>`)}
</ul>
<article style="width: 55%" class="tw-float-right tw-px-2 tw-py-4">
  <div class="tw-my-2 tw-text-center tw-text-gray tw-text-sm tw-w-full tw-font-normal">${item_info.date_published}</div>
  <section class="tw-clear-both tw-text-base tw-font-light tw-mb-4 tw-leading-normal tw-text-mid-gray">
    <p>${item_info.summary}</p>
  </section>
  <footer class="tw-text-center tw-text-gray tw-text-sm tw-font-normal">
    <a class="${READ_MORE_CLASS}" href="${item_info.url}">
      Read More
      <svg class="tw-w-4" data-icon="chevronRight" viewBox="0 0 32 32" style="fill:currentcolor">
        <title>chevronRight icon</title>
        <path d="M12 1 L26 16 L12 31 L8 27 L18 16 L8 5 z"></path>
      </svg>
    </a>
  </footer>
</article>` : html`
<div class="tw-p-8 tw-text-center tw-text-silver tw-m-4 tw-border tw-border-solid tw-border-light-gray">No Related Articles. Try A Different Category.</div>`}
<div class="tw-clear-both"></div>`;
}
