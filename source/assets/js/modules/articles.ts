/**
 * Articles section module
 */
import { getJSON } from './utils/http.ts';
import { byId } from './utils/dom.ts';
import type { Article, Feed } from '../types/feeds.ts';

import template from '../templates/latest_articles.ts';

const ARTICLES_URL = '/assets/json/articles.json';
const DISPLAY_COUNT = 5;
const SUMMARY_WORD_LIMIT = 40;

/** Display articles sorted by most recent */
function displayArticles(articles: Feed<Article>): void {
  const archive = byId('latest-articles');

  const sorted = [...articles.data].sort((a, b) =>
    new Date(b.date_published).getTime() - new Date(a.date_published).getTime()
  );

  sorted.forEach(article => {
    article.summary = article.summary.split(' ').slice(0, SUMMARY_WORD_LIMIT).join(' ');
  });

  archive.innerHTML = String(template(sorted.slice(0, DISPLAY_COUNT)));
}

/** Initialize the articles section */
export function init(): void {
  getJSON<Feed<Article>>(ARTICLES_URL)
    .then(data => displayArticles(data))
    .catch(error => console.log(error));
}
