import axios from 'axios';

// /sphinx explorer: the page ships with the top packages rendered; this loads
// the full list and filters/sorts it. State lives in the URL hash so views can be shared.

const template = require("./templates/sphinx_packages.hbs");

const PAGE = 50;
const TYPE_LABELS = { extension: "extension", theme: "theme", domain: "domain", other: "tool" };
// categories that just restate a type; cards show the next category instead (as in build.py)
const TYPE_CATEGORIES = { theme: "themes", domain: "domains" };
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const els = {
  q: document.getElementById("sphinxQuery"),
  type: document.getElementById("sphinxType"),
  cat: document.getElementById("sphinxCat"),
  sort: document.getElementById("sphinxSort"),
  since: document.getElementById("sphinxSince"),
  archived: document.getElementById("sphinxArchived"),
  reset: document.getElementById("sphinx-reset"),
  list: document.getElementById("sphinx-list"),
  count: document.getElementById("sphinx-count"),
  more: document.getElementById("sphinx-more"),
};

let packages = [];
let shown = PAGE;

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

const SORTS = {
  score: (a, b) => b.sc - a.sc || b.dl - a.dl,
  downloads: (a, b) => b.dl - a.dl,
  stars: (a, b) => (b.st || 0) - (a.st || 0) || b.dl - a.dl,
  released: (a, b) => (b.r || "").localeCompare(a.r || ""),
  name: (a, b) => a.s.localeCompare(b.s),
};

// filter controls and their hash keys; sort is handled separately (its default isn't "")
const FILTERS = { q: "q", type: "type", cat: "cat", since: "since", archived: "archived" };

// two-handle min/max slider over fixed, roughly log-spaced stops; the last stop means "no max"
class RangeFilter {
  constructor(id, key, field, stops) {
    this.root = document.getElementById(id);
    this.min = document.getElementById(`${id}Min`);
    this.max = document.getElementById(`${id}Max`);
    this.output = this.root.querySelector("output");
    this.key = key;
    this.field = field;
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
    const value = p[this.field] || 0;
    return value >= this.lo && value <= this.hi;
  }

  paint() {
    const pct = i => `${(i / this.last) * 100}%`;
    this.root.style.setProperty("--lo", pct(+this.min.value));
    this.root.style.setProperty("--hi", pct(+this.max.value));
    // both handles at the right end: the max input is on top and can't move right,
    // so lift the min handle to let it be dragged back
    this.min.style.zIndex = +this.min.value === this.last ? 2 : "";
    const label = n => (n === Infinity ? "" : human(n));
    if (!this.active) this.output.textContent = "Any";
    else if (this.hi === Infinity) this.output.textContent = `≥ ${label(this.lo)}`;
    else if (this.lo === 0) this.output.textContent = `≤ ${label(this.hi)}`;
    else if (this.lo === this.hi) this.output.textContent = label(this.lo);
    else this.output.textContent = `${label(this.lo)} – ${label(this.hi)}`;
    const text = i => (i === this.last ? `${human(this.stops[i])}+` : human(this.stops[i]));
    this.min.setAttribute("aria-valuetext", text(+this.min.value));
    this.max.setAttribute("aria-valuetext", text(+this.max.value));
  }
}

const ranges = [
  new RangeFilter("sphinxStars", "stars", "st", [0, 5, 10, 25, 50, 100, 250, 500, 1000, 2500, 5000]),
  new RangeFilter("sphinxDownloads", "dl", "dl",
    [0, 10, 100, 500, 1000, 5000, 10000, 50000, 100000, 500000, 1000000, 5000000]),
];

function readHash() {
  const params = new URLSearchParams(window.location.hash.substring(1));
  for (const [el, key] of Object.entries(FILTERS)) {
    els[el].value = params.get(key) || "";
    // unknown values (e.g. a category that was removed) fall back to "any"
    if (els[el].tagName === "SELECT" && els[el].selectedIndex < 0) els[el].value = "";
  }
  // older links used a full date; keep their year
  const since = (params.get("since") || "").slice(0, 4);
  els.since.value = since;
  if (els.since.selectedIndex < 0) els.since.value = "";
  ranges.forEach(range => range.read(params.get(range.key)));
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
  if (els.sort.value !== "score") params.set("sort", els.sort.value);
  const hash = params.toString();
  const base = window.location.pathname + window.location.search;
  history.replaceState(null, "", hash ? `${base}#${hash}` : base);
}

function filtered() {
  return Object.keys(FILTERS).some(el => els[el].value.trim()) || ranges.some(range => range.active);
}

function matches(p, terms) {
  if (els.type.value && p.t !== els.type.value) return false;
  if (els.cat.value && !p.c.includes(els.cat.value)) return false;
  if (!ranges.every(range => range.matches(p))) return false;
  // ISO dates compare correctly as strings
  if (els.since.value && (!p.r || p.r < `${els.since.value}-01-01`)) return false;
  if (els.archived.value === "hide" && p.a) return false;
  if (els.archived.value === "only" && !p.a) return false;
  return terms.every(term => p.hay.includes(term));
}

function render() {
  const terms = els.q.value.toLowerCase().split(/\s+/).filter(Boolean);
  const results = packages.filter(p => matches(p, terms)).sort(SORTS[els.sort.value]);
  const page = results.slice(0, shown);

  els.list.innerHTML = page.length
    ? template(page)
    : '<li class="sphinx-empty">No packages match.</li>';
  els.count.textContent = results.length === packages.length
    ? `${results.length} packages`
    : `${results.length} of ${packages.length} packages`;
  els.more.hidden = results.length <= shown;
  els.reset.hidden = !filtered();
}

function update() {
  shown = PAGE;
  writeHash();
  render();
}

axios.get('/assets/json/sphinx.json').then(response => {
  const catNames = Object.fromEntries(response.data.categories.map(c => [c.slug, c.name]));
  packages = response.data.packages.map(p => ({
    ...p,
    typeLabel: TYPE_LABELS[p.t],
    catName: catNames[p.c.find(c => c !== TYPE_CATEGORIES[p.t])],
    downloads: human(p.dl),
    stars: human(p.st),
    released: monthYear(p.r),
    // search name, summary, type, and category names ("diagram", "theme")
    hay: [p.n, p.s, p.d, TYPE_LABELS[p.t], ...p.c.map(c => catNames[c] || "")].join(" ").toLowerCase(),
  }));
  readHash();
  render();

  els.q.addEventListener("input", update);
  [els.type, els.cat, els.sort, els.since, els.archived]
    .forEach(el => el.addEventListener("change", update));
  // filter while dragging; the list is small enough to re-render per step
  ranges.forEach(range => [range.min, range.max].forEach(input => input.addEventListener("input", update)));
  els.reset.addEventListener("click", () => {
    Object.keys(FILTERS).forEach(el => { els[el].value = ""; });
    ranges.forEach(range => range.reset());
    update();
  });
  els.more.addEventListener("click", () => { shown += PAGE; render(); });
  window.addEventListener("hashchange", () => { readHash(); shown = PAGE; render(); });
}).catch(error => {
  // keep the server-rendered top list; just say filtering is unavailable
  console.log(error);
  els.count.textContent += " (couldn't load the full list; try again later)";
});
