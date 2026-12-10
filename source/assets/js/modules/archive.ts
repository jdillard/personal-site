/**
 * Blog and trip archives: entries grouped by year (newest first) or by category.
 * The page's #archive-nav items switch between the two (data-name="date" or "categories").
 * A URL hash other than a year (e.g. #sphinx) opens the category view scrolled to it.
 */
import { getJSON } from './utils/http.ts';
import { byId } from './utils/dom.ts';
import { formatShortDate, parseDate } from './utils/time.ts';
import type { Feed, FeedItem } from '../types/feeds.ts';
import template, { type ArchiveGroup } from '../templates/articles.ts';

type Sort = 'date' | 'categories';

export function initArchive(feedUrl: string): void {
  const urlHash = window.location.hash.substring(1);
  const archive = byId('archive');
  let feed: Feed<FeedItem>;
  let categories: string[] = [];

  const entry = (item: FeedItem) => ({ date: formatShortDate(item.date_published), title: item.title, url: item.url });

  function byYear(): ArchiveGroup[] {
    feed.data.sort((a, b) => parseDate(b.date_published).getTime() - parseDate(a.date_published).getTime());
    const groups: ArchiveGroup[] = [];
    let year: number | undefined;
    for (const item of feed.data) {
      const itemYear = parseDate(item.date_published).getFullYear();
      if (itemYear !== year) {
        year = itemYear;
        groups.push({ heading: String(year), slug: String(year), data: [] });
      }
      groups[groups.length - 1].data.push(entry(item));
    }
    return groups;
  }

  function byCategory(): ArchiveGroup[] {
    // replace() swaps only the first space; category links elsewhere use the same slugs
    return categories.map(category => ({
      heading: category,
      slug: category.replace(' ', '-'),
      data: feed.data.filter(item => item.categories.includes(category)).map(entry),
    }));
  }

  function show(sort: string | null): void {
    archive.innerHTML = "";
    if (sort === 'date') {
      archive.innerHTML = String(template(byYear()));
    } else if (sort === 'categories') {
      archive.innerHTML = String(template(byCategory()));
      if (urlHash) document.getElementById(urlHash)?.scrollIntoView();
    }
  }

  const initial: Sort = !urlHash || urlHash.startsWith("20") ? 'date' : 'categories';
  getJSON<Feed<FeedItem>>(feedUrl).then(data => {
    feed = data;
    categories = [...new Set(data.data.flatMap(item => item.categories))].sort();
    show(initial);
  });

  for (const item of byId('archive-nav').getElementsByClassName("nav-item")) {
    (item as HTMLElement).onclick = () => show(item.getAttribute('data-name'));
  }
}
