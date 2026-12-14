import type { Tick } from '../templates/logbook.ts';

/**
 * Parses CSV text (RFC 4180: quoted fields, doubled quotes, newlines inside quotes) into rows.
 */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;
  text = text.replace(/^﻿/, '');
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') { quoted = false; }
      else { field += c; }
    } else if (c === '"') {
      quoted = true;
    } else if (c === ',') {
      row.push(field); field = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') { i++; }
      row.push(field); field = '';
      rows.push(row); row = [];
    } else {
      field += c;
    }
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row); }
  return rows.filter(r => r.some(f => f !== ''));
}

/**
 * Simplifies a Mountain Project rating to one of `ratingOrder`, or '' if it isn't a
 * rock (YDS) or boulder (V) grade: drops safety and aid ("5.10a PG13", "5.9 A0"),
 * buckets letterless 5.10+ grades (5.10- → a, 5.10 → b, 5.10+ → d) and slash grades
 * up (5.10a/b → b), and drops +/- and V ranges (V1-2 → V1).
 */
export function simplifyRating(rating: string): string {
  const yds = /^5\.(\d+)([a-d])?(?:\/([a-d]))?([+-])?/.exec(rating.trim());
  if (yds) {
    const number = parseInt(yds[1]);
    if (number < 10) { return `5.${number}`; }
    const letter = yds[3] ?? yds[2] ?? (yds[4] === '-' ? 'a' : yds[4] === '+' ? 'd' : 'b');
    return `5.${number}${letter}`;
  }
  const v = /^V(\d+|-easy)/.exec(rating.trim());
  return v ? `V${v[1]}` : '';
}

const letters = ['a', 'b', 'c', 'd'];
/** Ratings from easiest to hardest, the order of the pyramid's rows. */
export const ratingOrder = [
  'V-easy',
  ...Array.from({ length: 18 }, (_, i) => `V${i}`),
  ...Array.from({ length: 10 }, (_, i) => `5.${i}`),
  ...Array.from({ length: 6 }, (_, i) => letters.map(l => `5.${i + 10}${l}`)).flat(),
];

/** Tick styles from best to worst; a route shows its best tick. Unlisted styles rank last. */
const styleRank = [
  'Onsight', 'Flash', 'Redpoint', 'Pinkpoint', 'Send', 'Solo', 'Lead',
  'Fell/Hung', 'Follow', 'TR', 'Attempt', 'Unknown',
];
const rank = (style: string) => {
  const i = styleRank.indexOf(style);
  return i < 0 ? styleRank.length : i;
};

/** Whether tick a beats tick b: a better style, or the same style more recently. */
function better(a: Tick, b: Tick): boolean {
  const byStyle = rank(a.style) - rank(b.style);
  return byStyle < 0 || (byStyle === 0 && a.date > b.date);
}

/**
 * Turns a Mountain Project tick export (CSV) into one tick per rated rock or boulder
 * route: its best tick (see styleRank), styled by the lead style (Onsight, Redpoint, ...),
 * else the style (Follow, TR, Send, ...), else 'Unknown'.
 */
export function ticksFromCsv(text: string): Tick[] {
  const [header, ...rows] = parseCsv(text);
  if (!header) { return []; }
  const column = (name: string) => header.indexOf(name);
  const cols = {
    date: column('Date'), route: column('Route'), rating: column('Rating'), url: column('URL'),
    style: column('Style'), leadStyle: column('Lead Style'), type: column('Route Type'),
  };
  if (Object.values(cols).some(i => i < 0)) {
    throw new Error("That doesn't look like a Mountain Project tick export.");
  }

  const byRoute = new Map<string, Tick>();
  for (const row of rows) {
    const rating = simplifyRating(row[cols.rating] ?? '');
    if (!rating) { continue; }
    const tick: Tick = {
      route: row[cols.route],
      // only web links: the table puts it in an href
      url: /^https?:\/\//i.test(row[cols.url]) ? row[cols.url] : '',
      type: row[cols.type],
      rating,
      style: row[cols.leadStyle] || row[cols.style] || 'Unknown',
      date: row[cols.date],
    };
    const key = tick.url || tick.route;
    const seen = byRoute.get(key);
    if (!seen || better(tick, seen)) { byRoute.set(key, tick); }
  }
  return [...byRoute.values()];
}
