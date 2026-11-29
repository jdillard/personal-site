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

function readHash() {
  const params = new URLSearchParams(window.location.hash.substring(1));
  els.q.value = params.get("q") || "";
  els.type.value = params.get("type") || "";
  els.cat.value = params.get("cat") || "";
  els.sort.value = SORTS[params.get("sort")] ? params.get("sort") : "score";
  // unknown values (e.g. a category that was removed) fall back to "all"
  if (els.type.selectedIndex < 0) els.type.value = "";
  if (els.cat.selectedIndex < 0) els.cat.value = "";
}

// update the url hash without triggering a navigation or hashchange event
function writeHash() {
  const params = new URLSearchParams();
  if (els.q.value.trim()) params.set("q", els.q.value.trim());
  if (els.type.value) params.set("type", els.type.value);
  if (els.cat.value) params.set("cat", els.cat.value);
  if (els.sort.value !== "score") params.set("sort", els.sort.value);
  const hash = params.toString();
  const base = window.location.pathname + window.location.search;
  history.replaceState(null, "", hash ? `${base}#${hash}` : base);
}

function matches(p, terms) {
  if (els.type.value && p.t !== els.type.value) return false;
  if (els.cat.value && !p.c.includes(els.cat.value)) return false;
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
  [els.type, els.cat, els.sort].forEach(el => el.addEventListener("change", update));
  els.more.addEventListener("click", () => { shown += PAGE; render(); });
  window.addEventListener("hashchange", () => { readHash(); shown = PAGE; render(); });
}).catch(error => {
  // keep the server-rendered top list; just say filtering is unavailable
  console.log(error);
  els.count.textContent += " (couldn't load the full list; try again later)";
});
