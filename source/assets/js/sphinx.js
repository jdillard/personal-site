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
  stars: document.getElementById("sphinxStars"),
  downloads: document.getElementById("sphinxDownloads"),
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
const FILTERS = { q: "q", type: "type", cat: "cat", stars: "stars", downloads: "dl", since: "since", archived: "archived" };

function readHash() {
  const params = new URLSearchParams(window.location.hash.substring(1));
  for (const [el, key] of Object.entries(FILTERS)) {
    els[el].value = params.get(key) || "";
    // unknown values (e.g. a category that was removed) fall back to "any"
    if (els[el].tagName === "SELECT" && els[el].selectedIndex < 0) els[el].value = "";
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(els.since.value)) els.since.value = "";
  els.sort.value = SORTS[params.get("sort")] ? params.get("sort") : "score";
}

// update the url hash without triggering a navigation or hashchange event
function writeHash() {
  const params = new URLSearchParams();
  for (const [el, key] of Object.entries(FILTERS)) {
    const value = els[el].value.trim();
    if (value) params.set(key, value);
  }
  if (els.sort.value !== "score") params.set("sort", els.sort.value);
  const hash = params.toString();
  const base = window.location.pathname + window.location.search;
  history.replaceState(null, "", hash ? `${base}#${hash}` : base);
}

function filtered() {
  return Object.keys(FILTERS).some(el => els[el].value.trim());
}

function matches(p, terms) {
  if (els.type.value && p.t !== els.type.value) return false;
  if (els.cat.value && !p.c.includes(els.cat.value)) return false;
  if (els.stars.value && (p.st || 0) < Number(els.stars.value)) return false;
  if (els.downloads.value && p.dl < Number(els.downloads.value)) return false;
  // ISO dates compare correctly as strings
  if (els.since.value && (!p.r || p.r < els.since.value)) return false;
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
  [els.type, els.cat, els.sort, els.stars, els.downloads, els.since, els.archived]
    .forEach(el => el.addEventListener("change", update));
  els.reset.addEventListener("click", () => {
    Object.keys(FILTERS).forEach(el => { els[el].value = ""; });
    update();
  });
  els.more.addEventListener("click", () => { shown += PAGE; render(); });
  window.addEventListener("hashchange", () => { readHash(); shown = PAGE; render(); });
}).catch(error => {
  // keep the server-rendered top list; just say filtering is unavailable
  console.log(error);
  els.count.textContent += " (couldn't load the full list; try again later)";
});
