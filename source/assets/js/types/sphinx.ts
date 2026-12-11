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
}

export interface SphinxData {
  packages: SphinxPackage[];
  inactive?: SphinxPackage[];
  categories: { slug: string; name: string }[];
  ossf?: { checks: { name: string; label: string }[] };
}
