// /assets/json/sphinx.json, written by tools/sphinx/build.py. Short keys keep the file small.

export type PackageType = 'extension' | 'theme' | 'domain' | 'other';

/** One package in sphinx.json (packages or inactive). */
export interface SphinxPackage {
  /** PyPI name (slug) */
  s: string;
  /** display name */
  n: string;
  /** PyPI summary */
  d?: string | null;
  t: PackageType;
  /** category slugs */
  c: string[];
  /** downloads in the last month */
  dl: number;
  /** score out of 10 */
  sc: number;
  /** OpenSSF Scorecard score; absent if not scanned */
  os?: number | null;
  /** per-check OpenSSF scores, in ossf.checks order; -1 when the check didn't run */
  oc?: (number | null)[];
  /** last release, YYYY-MM-DD */
  r?: string | null;
  /** official sphinx-doc package */
  o?: boolean;
  /** bundled with Sphinx */
  b?: boolean;
  /** why it's inactive */
  x?: string;
  /** no working source link */
  ns?: boolean;
  /** GitHub stars; null when unknown */
  st?: number | null;
  /** the repository's stars are shown on another (more downloaded) package */
  sr?: boolean;
  /** latest release or push, YYYY-MM-DD */
  act?: string | null;
  /** year of the first release */
  f?: number | null;
}

/** A 0-10 score histogram. */
export interface ScoreTotals {
  /** packages (or repositories) scored */
  count: number;
  /** count per whole score, 0-10 */
  total: number[];
}

export interface OssfCheck {
  name: string;
  label: string;
  /** repositories per band, in ossf.bands order */
  counts: number[];
  unscored: number;
}

export interface SphinxData {
  /** YYYY-MM-DD */
  generated: string;
  /** open issues and PRs in sphinx-doc/sphinx, every `step` days from `start` */
  history?: { repo: string; start: string; step: number; issues: number[]; prs: number[] };
  scores?: ScoreTotals & {
    /** per signal: packages at each point value, with what each value means */
    parts: { label: string; counts: number[]; levels?: string[] }[];
  };
  ossf?: ScoreTotals & {
    checks: OssfCheck[];
    bands: { name: string; level: string }[];
  };
  packages: SphinxPackage[];
  inactive?: SphinxPackage[];
  categories: { slug: string; name: string }[];
}
