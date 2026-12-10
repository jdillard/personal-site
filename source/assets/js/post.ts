import { getJSON } from './modules/utils/http.ts';
import { parallaxCover, balanceTitle } from './modules/post-layout.ts';
import { related } from './modules/related.ts';
import type { Article, Feed } from './types/feeds.ts';

import articlesTemplate from './templates/recent_articles.ts';

parallaxCover();

/* Related articles: a tab per category and a list of that category's other posts */
const container = document.getElementById("articles");

function showRelated(selected?: string): void {
  if (!container) return;
  getJSON<Feed<Article>>('/assets/json/articles.json')
    .then(feed => {
      const { types, list, info } = related(feed.data, container.dataset.article, selected, container.dataset.type);
      container.innerHTML = String(articlesTemplate({ types, items: list, item_info: info }));
    })
    .catch(error => console.log(error));
}

showRelated();

container?.addEventListener('click', event => {
  const target = event.target as Element;
  const tab = target.closest<HTMLElement>('.related-top-nav');
  if (tab) {
    container.dataset.type = tab.dataset.type;
    showRelated();
    return;
  }
  const item = target.closest<HTMLElement>('.related-side-nav');
  if (item) showRelated(item.dataset.article);
});

balanceTitle();
