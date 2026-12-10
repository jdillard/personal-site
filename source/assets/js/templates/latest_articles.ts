import { html } from '../modules/utils/html.ts';

export interface ArticleCard {
  url: string;
  title: string;
  categories: string[];
}

const CARD_SHADOW = 'tw-shadow-[4px_4px_8px_0_rgba(0,0,0,0.2)]';

/**
 * Home page "latest articles" list.
 */
export default function latestArticles(articles: readonly ArticleCard[]) {
  return html`
<div class="entry tw-mt-8">
  ${articles.map(article => html`
  <div class="tw-mb-4 ${CARD_SHADOW} ns:tw-mx-2 tw-mx-0 tw-p-4 tw-border tw-border-l-4 tw-border-solid tw-bg-white tw-border-light-gray hover:tw-border-l-light-red tw-rounded-lg">
    <a class="ns:tw-text-xl tw-text-lg tw-font-bold ns:tw-flex tw-items-center tw-no-underline tw-text-black/70 hover:tw-text-light-red focus-visible:tw-text-light-red" href="${article.url}">
      <span class="ns:tw-py-0 tw-py-1 tw-leading-normal tw-block">${article.title}</span>
    </a>
    <footer class="tw-text-gray tw-text-sm tw-font-normal">
      ${article.categories.map((category, i) => html`${i > 0 && ' / '}<a class="tw-text-sm tw-no-underline fancy-link tw-relative tw-text-gray hover:tw-text-light-red focus-visible:tw-text-light-red" href="/blog/archive.html#${category}">${category}</a>`)}
    </footer>
  </div>`)}
</div>
<div class="tw-py-5 tw-px-3 tw-text-center tw-border tw-border-light-gray tw-text-black/70 tw-bg-near-white ${CARD_SHADOW} tw-mt-6 tw-mb-3">
  <a href="/blog" class="tw-font-bold tw-text-mid-gray">Read More Articles</a>
</div>`;
}
