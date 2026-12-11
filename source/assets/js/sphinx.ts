import { getJSON } from './modules/utils/http.ts';
import { byId, find } from './modules/utils/dom.ts';
import { human } from './sphinx-format.ts';
import type { PackageType, SphinxData, SphinxPackage } from './types/sphinx.ts';

// /sphinx/packages explorer: the page ships with the top packages rendered; this loads
// every package and filters/sorts it. State lives in the URL hash so views can be shared.

import template, { type PackageCard } from './templates/sphinx_packages.ts';

/** A package with its card fields and search text. */
type Package = SphinxPackage & PackageCard & { hay: string };

// card icons for each type (as in card.html.j2): Lucide (lucide.dev, ISC) puzzle, palette, braces, wrench
const TYPE_ICONS: Record<PackageType, string> = {"extension": "M15.39 4.39a1 1 0 0 0 1.68-.474 2.5 2.5 0 1 1 3.014 3.015 1 1 0 0 0-.474 1.68l1.683 1.682a2.414 2.414 0 0 1 0 3.414L19.61 15.39a1 1 0 0 1-1.68-.474 2.5 2.5 0 1 0-3.014 3.015 1 1 0 0 1 .474 1.68l-1.683 1.682a2.414 2.414 0 0 1-3.414 0L8.61 19.61a1 1 0 0 0-1.68.474 2.5 2.5 0 1 1-3.014-3.015 1 1 0 0 0 .474-1.68l-1.683-1.682a2.414 2.414 0 0 1 0-3.414L4.39 8.61a1 1 0 0 1 1.68.474 2.5 2.5 0 1 0 3.014-3.015 1 1 0 0 1-.474-1.68l1.683-1.682a2.414 2.414 0 0 1 3.414 0z", "theme": "M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z M13.5 6.5h.01 M17.5 10.5h.01 M6.5 12.5h.01 M8.5 7.5h.01", "domain": "M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5c0 1.1.9 2 2 2h1 M16 21h1a2 2 0 0 0 2-2v-5c0-1.1.9-2 2-2a2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1", "other": "M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.106-3.105c.32-.322.863-.22.983.218a6 6 0 0 1-8.259 7.057l-7.91 7.91a1 1 0 0 1-2.999-3l7.91-7.91a6 6 0 0 1 7.057-8.259c.438.12.54.662.219.984z"};
const TYPE_LABELS: Record<PackageType, string> = { extension: "extension", theme: "theme", domain: "domain", other: "tool" };
// categories that just restate a type; cards show the next category instead (as in build.py)
const TYPE_CATEGORIES: Partial<Record<PackageType, string>> = { theme: "themes", domain: "domains" };
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const els = {
  q: byId<HTMLInputElement>("sphinxQuery"),
  type: byId<HTMLSelectElement>("sphinxType"),
  cat: byId<HTMLSelectElement>("sphinxCat"),
  sort: byId<HTMLSelectElement>("sphinxSort"),
  official: byId<HTMLInputElement>("sphinxOfficial"),
  noSource: byId<HTMLInputElement>("sphinxNoSource"),
  // absent when there are no inactive packages
  inactive: document.getElementById("sphinxInactive") as HTMLInputElement | null,
  reset: byId("sphinx-reset"),
  toggle: byId("sphinx-filter-toggle"),
  panel: byId("sphinx-filters"),
  badge: byId("sphinx-filter-badge"),
  list: byId("sphinx-list"),
  count: byId("sphinx-count"),
};

let packages: Package[] = [];
// OpenSSF Scorecard checks, in the order of each package's oc scores (sphinx.json's ossf.checks)
let checks: NonNullable<SphinxData["ossf"]>["checks"] = [];

// a link-only filter, not in the panel: #check=Maintained&band=fail lists the packages whose
// repository lands in that segment of the stats page's checks chart (bands as build.py's ossf_band)
const BANDS: Record<string, { name: string; test: (score: number) => boolean }> = {
  fail: { name: "fail", test: s => s === 0 },
  partly: { name: "partly pass", test: s => s >= 1 && s < 8 },
  pass: { name: "pass", test: s => s >= 8 },
  unscored: { name: "not scored", test: s => s < 0 },
};
const checkFilter = { name: "", band: "" };
const checkChip = document.createElement("button");
checkChip.type = "button";
checkChip.className = "sphinx-check-chip";
checkChip.hidden = true;
els.count.parentNode!.insertBefore(checkChip, els.reset);

function monthYear(date: string | null | undefined): string {
  if (!date) return "-";
  const [y, m] = date.split("-");
  return `${MONTHS[Number(m) - 1]} ${y}`;
}

// every sort mixes in bundled (b) and inactive (x) packages; their cards just hide the score
// (as build.py's explorer_order)
const SORTS: Record<string, (a: Package, b: Package) => number> = {
  score: (a, b) => b.sc - a.sc || b.dl - a.dl || a.s.localeCompare(b.s),
  downloads: (a, b) => b.dl - a.dl,
  // OpenSSF Scorecard score; packages it hasn't scanned go last
  ossf: (a, b) => (b.os ?? -1) - (a.os ?? -1) || b.dl - a.dl,
  released: (a, b) => (b.r || "").localeCompare(a.r || ""),
  name: (a, b) => a.s.localeCompare(b.s),
};

// filter controls and their hash keys; sort is handled separately (its default isn't "")
const FILTERS = { q: "q", type: "type", cat: "cat" } as const;
const filterEntries = Object.entries(FILTERS) as [keyof typeof FILTERS, string][];
const filterEls = Object.keys(FILTERS) as (keyof typeof FILTERS)[];

// two-handle min/max slider over fixed, roughly log-spaced stops; the last stop means "no max"
class RangeFilter {
  readonly root: HTMLElement;
  readonly min: HTMLInputElement;
  readonly max: HTMLInputElement;
  readonly output: HTMLOutputElement;
  readonly last: number;
  /** hash key */
  readonly key: string;
  readonly value: (p: Package) => number;
  readonly stops: number[];
  readonly format: (n: number) => string;

  constructor(id: string, key: string, value: (p: Package) => number, stops: number[], format: (n: number) => string = human) {
    this.key = key;
    this.value = value;
    this.stops = stops;
    this.format = format;
    this.root = byId(id);
    this.min = byId<HTMLInputElement>(`${id}Min`);
    this.max = byId<HTMLInputElement>(`${id}Max`);
    this.output = find<HTMLOutputElement>(this.root, "output");
    this.last = stops.length - 1;
    [this.min, this.max].forEach(input => { input.max = String(this.last); });
    this.reset();
    // keep the handles from crossing: the one being dragged pushes the other
    this.min.addEventListener("input", () => {
      if (+this.min.value > +this.max.value) this.max.value = this.min.value;
      this.paint();
    });
    this.max.addEventListener("input", () => {
      if (+this.max.value < +this.min.value) this.min.value = this.max.value;
      this.paint();
    });
  }

  get lo(): number { return this.stops[+this.min.value]; }

  get hi(): number { return +this.max.value === this.last ? Infinity : this.stops[+this.max.value]; }

  get active(): boolean { return +this.min.value > 0 || +this.max.value < this.last; }

  reset(): void {
    this.min.value = "0";
    this.max.value = String(this.last);
    this.paint();
  }

  // nearest stop at or below a value from the URL
  index(value: number): number {
    let i = 0;
    while (i < this.last && this.stops[i + 1] <= value) i++;
    return i;
  }

  // "100-1000", "100-" (no max), or a bare "100" (min only, older links)
  read(text: string | null): void {
    this.reset();
    const m = /^(\d*)(-(\d*))?$/.exec(text || "");
    if (!m) return;
    if (m[1]) this.min.value = String(this.index(+m[1]));
    if (m[3]) this.max.value = String(Math.max(this.index(+m[3]), +this.min.value));
    this.paint();
  }

  write(): string {
    if (!this.active) return "";
    return `${this.lo}-${this.hi === Infinity ? "" : this.hi}`;
  }

  matches(p: Package): boolean {
    if (!this.active) return true;
    const value = this.value(p);
    return value >= this.lo && value <= this.hi;
  }

  paint(): void {
    const pct = (i: number) => `${(i / this.last) * 100}%`;
    this.root.style.setProperty("--lo", pct(+this.min.value));
    this.root.style.setProperty("--hi", pct(+this.max.value));
    // both handles at the right end: the max input is on top and can't move right,
    // so lift the min handle to let it be dragged back
    this.min.style.zIndex = +this.min.value === this.last ? "2" : "";
    const label = (n: number) => (n === Infinity ? "" : this.format(n));
    if (!this.active) this.output.textContent = "Any";
    else if (this.hi === Infinity) this.output.textContent = `≥ ${label(this.lo)}`;
    else if (this.lo === 0) this.output.textContent = `≤ ${label(this.hi)}`;
    else if (this.lo === this.hi) this.output.textContent = label(this.lo);
    else this.output.textContent = `${label(this.lo)} – ${label(this.hi)}`;
    const text = (i: number) => (i === this.last ? `${this.format(this.stops[i])}+` : this.format(this.stops[i]));
    this.min.setAttribute("aria-valuetext", text(+this.min.value));
    this.max.setAttribute("aria-valuetext", text(+this.max.value));
  }
}

// release years come from the data, so the page lists them
const releaseYears = byId("sphinxReleased").dataset.years!.split(",").map(Number);

const ranges = [
  new RangeFilter("sphinxDownloads", "dl", p => p.dl,
    [0, 10, 100, 500, 1000, 5000, 10000, 50000, 100000, 500000, 1000000, 5000000]),
  // packages with no known release drop out once a year range is set
  new RangeFilter("sphinxReleased", "released", p => (p.r ? Number(p.r.slice(0, 4)) : 0), releaseYears, String),
];

function readHash(): void {
  const params = new URLSearchParams(window.location.hash.substring(1));
  for (const [el, key] of filterEntries) {
    const input = els[el];
    input.value = params.get(key) || "";
    // unknown values (e.g. a category that was removed) fall back to "any"
    if (input instanceof HTMLSelectElement && input.selectedIndex < 0) input.value = "";
  }
  ranges.forEach(range => range.read(params.get(range.key)));
  els.official.checked = params.get("official") === "1";
  els.noSource.checked = params.get("nosource") === "1";
  if (els.inactive) els.inactive.checked = params.get("inactive") === "1";
  // older links: since=YYYY or since=YYYY-MM-DD meant "released in or after that year"
  const since = /^(\d{4})/.exec(params.get("since") || "");
  if (since && !params.get("released")) ranges[1].read(`${since[1]}-`);
  // own keys only: #sort=toString would otherwise match an inherited method
  const sort = params.get("sort") ?? "";
  els.sort.value = Object.hasOwn(SORTS, sort) ? sort : "score";
  // unknown checks or bands are dropped
  const check = params.get("check") ?? "";
  checkFilter.name = checks.some(c => c.name === check) ? check : "";
  const band = params.get("band") ?? "";
  checkFilter.band = checkFilter.name && Object.hasOwn(BANDS, band) ? band : "";
}

// update the url hash without triggering a navigation or hashchange event
function writeHash(): void {
  const params = new URLSearchParams();
  for (const [el, key] of filterEntries) {
    const value = els[el].value.trim();
    if (value) params.set(key, value);
  }
  ranges.forEach(range => {
    const value = range.write();
    if (value) params.set(range.key, value);
  });
  if (els.official.checked) params.set("official", "1");
  if (els.noSource.checked) params.set("nosource", "1");
  if (els.inactive?.checked) params.set("inactive", "1");
  if (els.sort.value !== "score") params.set("sort", els.sort.value);
  if (checkFilter.name) params.set("check", checkFilter.name);
  if (checkFilter.band) params.set("band", checkFilter.band);
  const hash = params.toString();
  const base = window.location.pathname + window.location.search;
  history.replaceState(null, "", hash ? `${base}#${hash}` : base);
}

// filters in the collapsible panel that are set (search and sort don't count)
function activeFilters(): number {
  return [els.type.value, els.cat.value, els.official.checked, els.noSource.checked, els.inactive?.checked,
    checkFilter.name]
    .filter(Boolean).length
    + ranges.filter(range => range.active).length;
}

function filtered(): boolean {
  return filterEls.some(el => els[el].value.trim()) || ranges.some(range => range.active)
    || els.official.checked || els.noSource.checked || Boolean(els.inactive?.checked) || Boolean(checkFilter.name);
}

// the packages being searched: inactive ones, and ones with no working source link (none on PyPI
// or in projects.yaml, or its GitHub repo is gone), only when asked for
const pool = () => packages.filter(p => (els.inactive?.checked || !p.x) && (els.noSource.checked || !p.ns));

function matches(p: Package, terms: string[]): boolean {
  if (els.type.value && p.t !== els.type.value) return false;
  if (els.cat.value && !p.c.includes(els.cat.value)) return false;
  if (!ranges.every(range => range.matches(p))) return false;
  if (els.official.checked && !p.o) return false;
  if (checkFilter.name) {
    // packages Scorecard hasn't scanned, or where the check didn't run, drop out
    const score = p.oc?.[checks.findIndex(c => c.name === checkFilter.name)];
    if (score == null || (checkFilter.band && !BANDS[checkFilter.band].test(score))) return false;
  }
  return terms.every(term => p.hay.includes(term));
}

function render(): void {
  const terms = els.q.value.toLowerCase().split(/\s+/).filter(Boolean);
  const results = pool().filter(p => matches(p, terms)).sort(SORTS[els.sort.value]);
  els.list.innerHTML = results.length
    ? String(template(results))
    : '<li class="sphinx-empty">No packages match.</li>';
  const total = pool().length;
  els.count.textContent = results.length === total
    ? `${results.length} packages`
    : `${results.length} of ${total} packages`;
  els.reset.hidden = !filtered();
  const count = activeFilters();
  els.badge.hidden = !count;
  els.badge.textContent = String(count);
  els.toggle.title = count ? `Filters (${count} active)` : "Filters";
  const check = checks.find(c => c.name === checkFilter.name);
  checkChip.hidden = !check;
  if (check) {
    const label = `OpenSSF ${check.label}${checkFilter.band ? `: ${BANDS[checkFilter.band].name}` : ""}`;
    checkChip.textContent = `${label} ×`;
    checkChip.setAttribute("aria-label", `Remove filter: ${label}`);
  }
}

function update(): void {
  writeHash();
  render();
}

// the /sphinx search box submits ?q=; fold it into the hash, where the rest of the state lives
const searchQuery = new URLSearchParams(window.location.search).get("q");
if (searchQuery !== null) {
  const params = new URLSearchParams(window.location.hash.substring(1));
  if (searchQuery.trim() && !params.has("q")) params.set("q", searchQuery.trim());
  const hash = params.toString();
  history.replaceState(null, "", hash ? `${window.location.pathname}#${hash}` : window.location.pathname);
  els.q.value = params.get("q") || "";
}

getJSON<SphinxData>('/assets/json/sphinx.json').then(data => {
  checks = data.ossf?.checks || [];
  const catNames = Object.fromEntries(data.categories.map(c => [c.slug, c.name]));
  packages = [...data.packages, ...(data.inactive || [])].map((p): Package => ({
    ...p,
    // capitalized, as card.html.j2 shows it
    typeLabel: TYPE_LABELS[p.t].charAt(0).toUpperCase() + TYPE_LABELS[p.t].slice(1),
    catList: p.c.filter(c => c !== TYPE_CATEGORIES[p.t] && catNames[c]).map(c => ({ slug: c, name: catNames[c] })),
    downloads: human(p.dl),
    released: monthYear(p.r),
    ossf: p.os == null ? "-" : p.os.toFixed(1),
    typeIcon: TYPE_ICONS[p.t],
    // inactive packages have no page here: their card links to PyPI
    href: p.x ? `https://pypi.org/project/${p.s}/` : `/sphinx/${p.s}`,
    // search name, summary, type, and category names ("diagram", "theme")
    hay: [p.n, p.s, p.d, TYPE_LABELS[p.t], ...p.c.map(c => catNames[c] || "")].join(" ").toLowerCase(),
  }));
  readHash();
  render();

  els.q.addEventListener("input", update);
  [els.type, els.cat, els.sort, els.official, els.noSource, els.inactive]
    .forEach(el => el?.addEventListener("change", update));
  // filter while dragging; the list is small enough to re-render per step
  ranges.forEach(range => [range.min, range.max].forEach(input => input.addEventListener("input", update)));
  els.toggle.addEventListener("click", () => {
    const open = els.panel.hidden;
    els.panel.hidden = !open;
    els.toggle.setAttribute("aria-expanded", String(open));
  });
  els.reset.addEventListener("click", () => {
    filterEls.forEach(el => { els[el].value = ""; });
    els.official.checked = false;
    els.noSource.checked = false;
    if (els.inactive) els.inactive.checked = false;
    ranges.forEach(range => range.reset());
    checkFilter.name = checkFilter.band = "";
    update();
  });
  checkChip.addEventListener("click", () => {
    checkFilter.name = checkFilter.band = "";
    update();
  });
  window.addEventListener("hashchange", () => { readHash(); render(); });
  // a card's category chip filters the list in place (a modified click still opens the category's page)
  els.list.addEventListener("click", event => {
    const chip = (event.target as Element).closest<HTMLElement>("[data-cat]");
    if (!chip || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (![...els.cat.options].some(option => option.value === chip.dataset.cat)) return;
    event.preventDefault();
    els.cat.value = chip.dataset.cat!;
    update();
    if (els.list.getBoundingClientRect().top < 0) els.list.scrollIntoView({ behavior: "smooth" });
  });
}).catch(error => {
  // keep the server-rendered top list; just say filtering is unavailable
  console.log(error);
  els.count.textContent += " (couldn't load the full list; try again later)";
});
