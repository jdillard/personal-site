import axios from 'axios';

// /sphinx/packages explorer: the page ships with the top packages rendered; this loads
// every package and filters/sorts it. State lives in the URL hash so views can be shared.

const template = require("./templates/sphinx_packages.hbs");

// card icons for each type (as in card.html.j2)
const TYPE_ICONS = {"extension": "M2 5.5h2.6a2.1 2.1 0 1 1 4.2 0H11v2.6a2.1 2.1 0 1 1 0 4.2V14.5H2Z", "theme": "M8 2a6 6 0 1 0 0 12c1 0 1.4-.8.9-1.6-.5-.9 0-1.9 1.1-1.9H12a2 2 0 0 0 2-2A6 6 0 0 0 8 2Z M5 7.5h.01 M7.5 5h.01 M10.5 6h.01", "domain": "M6 2.5c-1.4 0-2 .6-2 2v1.6c0 1-.5 1.6-1.5 1.9 1 .3 1.5.9 1.5 1.9v1.6c0 1.4.6 2 2 2 M10 2.5c1.4 0 2 .6 2 2v1.6c0 1 .5 1.6 1.5 1.9-1 .3-1.5.9-1.5 1.9v1.6c0 1.4-.6 2-2 2", "other": "M10.5 2a3.5 3.5 0 0 0-3.3 4.6l-4.7 4.7a1.4 1.4 0 0 0 2 2l4.7-4.7A3.5 3.5 0 0 0 13.8 5l-2 2-1.8-.5-.5-1.8 2-2A3.5 3.5 0 0 0 10.5 2Z"};
const TYPE_LABELS = { extension: "extension", theme: "theme", domain: "domain", other: "tool" };
// categories that just restate a type; cards show the next category instead (as in build.py)
const TYPE_CATEGORIES = { theme: "themes", domain: "domains" };
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const els = {
  q: document.getElementById("sphinxQuery"),
  type: document.getElementById("sphinxType"),
  cat: document.getElementById("sphinxCat"),
  sort: document.getElementById("sphinxSort"),
  official: document.getElementById("sphinxOfficial"),
  noSource: document.getElementById("sphinxNoSource"),
  // absent when there are no inactive packages
  inactive: document.getElementById("sphinxInactive"),
  reset: document.getElementById("sphinx-reset"),
  toggle: document.getElementById("sphinx-filter-toggle"),
  panel: document.getElementById("sphinx-filters"),
  badge: document.getElementById("sphinx-filter-badge"),
  list: document.getElementById("sphinx-list"),
  count: document.getElementById("sphinx-count"),
};

let packages = [];

function human(n) {
  if (n === null || n === undefined) return "-";
  if (n >= 1e6) return `${(n / 1e6).toFixed(1).replace(/\.0$/, "")}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(1).replace(/\.0$/, "")}k`;
  return String(n);
}

function monthYear(date) {
  if (!date) return "-";
  const [y, m] = date.split("-");
  return `${MONTHS[Number(m) - 1]} ${y}`;
}

// packages bundled with Sphinx (b) aren't ranked: they go last in the ranking sorts, and
// inactive ones (x) after them
const unranked = (a, b) => (a.x ? 2 : a.b ? 1 : 0) - (b.x ? 2 : b.b ? 1 : 0);
const SORTS = {
  score: (a, b) => unranked(a, b) || b.sc - a.sc || b.dl - a.dl,
  downloads: (a, b) => unranked(a, b) || b.dl - a.dl,
  // OpenSSF Scorecard score; packages it hasn't scanned go last
  ossf: (a, b) => (b.os ?? -1) - (a.os ?? -1) || b.dl - a.dl,
  released: (a, b) => (b.r || "").localeCompare(a.r || ""),
  name: (a, b) => a.s.localeCompare(b.s),
};

// filter controls and their hash keys; sort is handled separately (its default isn't "")
const FILTERS = { q: "q", type: "type", cat: "cat" };

// two-handle min/max slider over fixed, roughly log-spaced stops; the last stop means "no max"
class RangeFilter {
  // value: package -> number; format: number -> label
  constructor(id, key, value, stops, format = human) {
    this.root = document.getElementById(id);
    this.min = document.getElementById(`${id}Min`);
    this.max = document.getElementById(`${id}Max`);
    this.output = this.root.querySelector("output");
    this.key = key;
    this.value = value;
    this.format = format;
    this.stops = stops;
    this.last = stops.length - 1;
    [this.min, this.max].forEach(input => { input.max = this.last; });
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

  get lo() { return this.stops[+this.min.value]; }

  get hi() { return +this.max.value === this.last ? Infinity : this.stops[+this.max.value]; }

  get active() { return +this.min.value > 0 || +this.max.value < this.last; }

  reset() {
    this.min.value = 0;
    this.max.value = this.last;
    this.paint();
  }

  // nearest stop at or below a value from the URL
  index(value) {
    let i = 0;
    while (i < this.last && this.stops[i + 1] <= value) i++;
    return i;
  }

  // "100-1000", "100-" (no max), or a bare "100" (min only, older links)
  read(text) {
    this.reset();
    const m = /^(\d*)(-(\d*))?$/.exec(text || "");
    if (!m) return;
    if (m[1]) this.min.value = this.index(+m[1]);
    if (m[3]) this.max.value = Math.max(this.index(+m[3]), +this.min.value);
    this.paint();
  }

  write() {
    if (!this.active) return "";
    return `${this.lo}-${this.hi === Infinity ? "" : this.hi}`;
  }

  matches(p) {
    if (!this.active) return true;
    const value = this.value(p);
    return value >= this.lo && value <= this.hi;
  }

  paint() {
    const pct = i => `${(i / this.last) * 100}%`;
    this.root.style.setProperty("--lo", pct(+this.min.value));
    this.root.style.setProperty("--hi", pct(+this.max.value));
    // both handles at the right end: the max input is on top and can't move right,
    // so lift the min handle to let it be dragged back
    this.min.style.zIndex = +this.min.value === this.last ? 2 : "";
    const label = n => (n === Infinity ? "" : this.format(n));
    if (!this.active) this.output.textContent = "Any";
    else if (this.hi === Infinity) this.output.textContent = `≥ ${label(this.lo)}`;
    else if (this.lo === 0) this.output.textContent = `≤ ${label(this.hi)}`;
    else if (this.lo === this.hi) this.output.textContent = label(this.lo);
    else this.output.textContent = `${label(this.lo)} – ${label(this.hi)}`;
    const text = i => (i === this.last ? `${this.format(this.stops[i])}+` : this.format(this.stops[i]));
    this.min.setAttribute("aria-valuetext", text(+this.min.value));
    this.max.setAttribute("aria-valuetext", text(+this.max.value));
  }
}

// release years come from the data, so the page lists them
const releaseYears = document.getElementById("sphinxReleased").dataset.years.split(",").map(Number);

const ranges = [
  new RangeFilter("sphinxDownloads", "dl", p => p.dl,
    [0, 10, 100, 500, 1000, 5000, 10000, 50000, 100000, 500000, 1000000, 5000000]),
  // packages with no known release drop out once a year range is set
  new RangeFilter("sphinxReleased", "released", p => (p.r ? Number(p.r.slice(0, 4)) : 0), releaseYears, String),
];

function readHash() {
  const params = new URLSearchParams(window.location.hash.substring(1));
  for (const [el, key] of Object.entries(FILTERS)) {
    els[el].value = params.get(key) || "";
    // unknown values (e.g. a category that was removed) fall back to "any"
    if (els[el].tagName === "SELECT" && els[el].selectedIndex < 0) els[el].value = "";
  }
  ranges.forEach(range => range.read(params.get(range.key)));
  els.official.checked = params.get("official") === "1";
  els.noSource.checked = params.get("nosource") === "1";
  if (els.inactive) els.inactive.checked = params.get("inactive") === "1";
  // older links: since=YYYY or since=YYYY-MM-DD meant "released in or after that year"
  const since = /^(\d{4})/.exec(params.get("since") || "");
  if (since && !params.get("released")) ranges[1].read(`${since[1]}-`);
  els.sort.value = SORTS[params.get("sort")] ? params.get("sort") : "score";
}

// update the url hash without triggering a navigation or hashchange event
function writeHash() {
  const params = new URLSearchParams();
  for (const [el, key] of Object.entries(FILTERS)) {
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
  const hash = params.toString();
  const base = window.location.pathname + window.location.search;
  history.replaceState(null, "", hash ? `${base}#${hash}` : base);
}

// filters in the collapsible panel that are set (search and sort don't count)
function activeFilters() {
  return [els.type.value, els.cat.value, els.official.checked, els.noSource.checked, els.inactive?.checked]
    .filter(Boolean).length
    + ranges.filter(range => range.active).length;
}

function filtered() {
  return Object.keys(FILTERS).some(el => els[el].value.trim()) || ranges.some(range => range.active)
    || els.official.checked || els.noSource.checked || Boolean(els.inactive?.checked);
}

// the packages being searched: inactive ones only when asked for
const pool = () => (els.inactive?.checked ? packages : packages.filter(p => !p.x));

function matches(p, terms) {
  if (els.type.value && p.t !== els.type.value) return false;
  if (els.cat.value && !p.c.includes(els.cat.value)) return false;
  if (!ranges.every(range => range.matches(p))) return false;
  if (els.official.checked && !p.o) return false;
  // no working source link: none on PyPI or in projects.yaml, or its GitHub repo is gone
  if (els.noSource.checked && !p.ns) return false;
  return terms.every(term => p.hay.includes(term));
}

function render() {
  const terms = els.q.value.toLowerCase().split(/\s+/).filter(Boolean);
  const results = pool().filter(p => matches(p, terms)).sort(SORTS[els.sort.value]);
  els.list.innerHTML = results.length
    ? template(results)
    : '<li class="sphinx-empty">No packages match.</li>';
  const total = pool().length;
  els.count.textContent = results.length === total
    ? `${results.length} packages`
    : `${results.length} of ${total} packages`;
  els.reset.hidden = !filtered();
  const count = activeFilters();
  els.badge.hidden = !count;
  els.badge.textContent = count;
  els.toggle.title = count ? `Filters (${count} active)` : "Filters";
}

function update() {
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

axios.get('/assets/json/sphinx.json').then(response => {
  const catNames = Object.fromEntries(response.data.categories.map(c => [c.slug, c.name]));
  packages = [...response.data.packages, ...(response.data.inactive || [])].map(p => ({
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
    .filter(Boolean).forEach(el => el.addEventListener("change", update));
  // filter while dragging; the list is small enough to re-render per step
  ranges.forEach(range => [range.min, range.max].forEach(input => input.addEventListener("input", update)));
  els.toggle.addEventListener("click", () => {
    const open = els.panel.hidden;
    els.panel.hidden = !open;
    els.toggle.setAttribute("aria-expanded", String(open));
  });
  els.reset.addEventListener("click", () => {
    Object.keys(FILTERS).forEach(el => { els[el].value = ""; });
    els.official.checked = false;
    els.noSource.checked = false;
    if (els.inactive) els.inactive.checked = false;
    ranges.forEach(range => range.reset());
    update();
  });
  window.addEventListener("hashchange", () => { readHash(); render(); });
  // a card's category chip filters the list in place (a modified click still opens the category's page)
  els.list.addEventListener("click", event => {
    const chip = event.target.closest("[data-cat]");
    if (!chip || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (![...els.cat.options].some(option => option.value === chip.dataset.cat)) return;
    event.preventDefault();
    els.cat.value = chip.dataset.cat;
    update();
    if (els.list.getBoundingClientRect().top < 0) els.list.scrollIntoView({ behavior: "smooth" });
  });
}).catch(error => {
  // keep the server-rendered top list; just say filtering is unavailable
  console.log(error);
  els.count.textContent += " (couldn't load the full list; try again later)";
});
