/**
 * "Related articles" / "related trips" boxes: category tabs, a list of the other entries in the
 * active category, and the selected entry's details.
 */
import { parseDate } from './utils/time.ts';
import type { FeedItem } from '../types/feeds.ts';
import type { RelatedTab } from '../templates/recent_articles.ts';

const longDate = new Intl.DateTimeFormat("en-US", { year: 'numeric', month: 'long', day: 'numeric' });

export type RelatedItem<T extends FeedItem> = T & { border_class: string; text_class: string };

/**
 * @param items the whole feed
 * @param current title of the page being viewed (left out of the list)
 * @param selected title of the entry to show details for; defaults to the first one
 * @param activeType the category tab that's selected
 */
export function related<T extends FeedItem>(items: T[], current: string | undefined, selected: string | undefined, activeType: string | undefined) {
  const types: RelatedTab[] = [];
  for (const item of items) {
    if (!types.some(t => t.type === item.type)) {
      types.push({ bg_class: item.type === activeType ? "tw-bg-light-red" : "tw-bg-silver", type: item.type });
    }
  }

  const list: RelatedItem<T>[] = [];
  for (const item of items) {
    if (item.type !== activeType || item.title === current) continue;
    const isSelected = selected ? selected === item.title : list.length === 0;
    list.push({
      ...item,
      border_class: isSelected ? 'tw-border-light-red' : 'tw-border-white',
      text_class: isSelected ? 'tw-text-light-red' : 'tw-text-black/70',
      date_published: longDate.format(parseDate(item.date_published)),
    });
  }

  const info = selected ? list.find(item => item.title === selected) : list[0];
  return { types, list, info };
}
