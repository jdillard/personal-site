/**
 * Shapes of the Jekyll-built feeds in source/assets/json (articles.json, trips.json).
 * Nothing checks these at runtime; they describe what the Liquid templates output.
 */

export interface FeedItem {
  id: string;
  title: string;
  /** absolute URL */
  url: string;
  /** excerpt, HTML stripped */
  summary: string;
  /** YYYY-MM-DD */
  date_published: string;
  popularity: number;
  type: string;
  categories: string[];
}

export type Article = FeedItem;

export interface Trip extends FeedItem {
  /** cover image path */
  image: string;
}

export interface Feed<T extends FeedItem> {
  total: number;
  page: number;
  per_page: number;
  data: T[];
}
