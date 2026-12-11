import {
  select, pointer, scaleTime, scaleLinear, scaleLog, scaleBand, axisBottom, axisLeft, line, stack,
  bisector, max, extent, timeFormat, utcParse, Delaunay,
  type Selection, type ScaleLinear, type ScaleBand,
} from 'd3';
import { human } from './sphinx-format.ts';
import { byId } from './modules/utils/dom.ts';
import type { OssfCheck, PackageType, ScoreTotals, SphinxData, SphinxPackage } from './types/sphinx.ts';

type Svg = Selection<SVGSVGElement, unknown, null, undefined>;

/** What a chart tooltip shows: a title (after an optional swatch class) and lines below it. */
interface Tip { swatch?: string; title: string; lines: string[] }

/** One segment of a stacked bar (renderStack). */
interface Segment {
  count: number;
  /** shade class */
  cls: string;
  title: string;
  level?: string;
  /** explorer link listing the segment's packages */
  href?: string | false;
}

// Charts on /sphinx, drawn from sphinx.json (build.py): open issues/PRs in sphinx-doc/sphinx
// over time, new packages per year, stars against downloads, how packages score, and OpenSSF
// Scorecard results. Loaded as its own chunk.
// Hovering shows a point's values; on touch, a tap selects and the selection stays until the next tap,
// or a tap outside the chart clears it.

const DAY = 864e5;
const MARGIN = { top: 10, right: 10, bottom: 24, left: 40 };
const TYPES: PackageType[] = ["extension", "theme", "domain", "other"];
const fmtDate = timeFormat("%b %-d, %Y");
const fmtMonth = timeFormat("%b %Y");

// draw now, and again when the container's width changes
function responsive(el: HTMLElement, draw: () => void): void {
  let width = el.clientWidth;
  window.addEventListener("resize", () => {
    if (el.clientWidth === width) return;
    width = el.clientWidth;
    draw();
  });
  draw();
}

function svgFor(el: HTMLElement): { svg: Svg; width: number; height: number } {
  const width = el.clientWidth;
  const height = el.clientHeight;
  select(el).selectAll("*").remove();
  const svg = select(el).append("svg")
    .attr("viewBox", `0 0 ${width} ${height}`)
    .attr("width", width)
    .attr("height", height)
    .attr("aria-hidden", "true");
  return { svg, width, height };
}

// a hover tooltip inside a chart container (redrawn charts make a new one: svgFor clears the container)
function chartTip(el: HTMLElement): HTMLDivElement {
  const tip = document.createElement("div");
  tip.className = "sphinx-chart-tip";
  tip.setAttribute("aria-hidden", "true");
  el.append(tip);
  return tip;
}

// fill the tooltip with a title (after an optional swatch class) and lines, and place it beside
// (cx, cy), flipped toward the middle so it stays inside the chart
function showTip(tip: HTMLElement, { swatch, title, lines }: Tip, cx: number, cy: number, width: number, height: number): void {
  const head = document.createElement("div");
  head.className = "sphinx-chart-tip-title";
  if (swatch) {
    const mark = document.createElement("span");
    mark.className = `sphinx-chart-swatch ${swatch}`;
    head.append(mark, " ");
  }
  head.append(title);
  tip.replaceChildren(head, ...lines.map(text => {
    const line = document.createElement("div");
    line.textContent = text;
    return line;
  }));
  tip.style.display = "block";
  tip.style.left = `${cx}px`;
  tip.style.top = `${cy}px`;
  const dx = cx > width / 2 ? "calc(-100% - 10px)" : "10px";
  const dy = cy > height / 2 ? "calc(-100% - 10px)" : "10px";
  tip.style.transform = `translate(${dx}, ${dy})`;
}

// on touch there's no pointerleave to reset a chart, so a tap outside it does. Returns a setter
// for the reset (each redraw passes its own); one document listener per chart, not per draw
function touchReset(el: HTMLElement): (fn: () => void) => void {
  let reset: (() => void) | null = null;
  document.addEventListener("pointerdown", event => {
    if (event.pointerType !== "mouse" && reset && !el.contains(event.target as Node)) reset();
  });
  return fn => { reset = fn; };
}

function overlay(svg: Svg, width: number, height: number) {
  return svg.append("rect")
    .attr("class", "sphinx-chart-overlay")
    .attr("x", MARGIN.left)
    .attr("y", MARGIN.top)
    .attr("width", width - MARGIN.left - MARGIN.right)
    .attr("height", height - MARGIN.top - MARGIN.bottom);
}

function yAxis(svg: Svg, y: ScaleLinear<number, number>, width: number, ticks: number, format?: string): void {
  svg.append("g")
    .attr("class", "sphinx-chart-axis sphinx-chart-grid")
    .attr("transform", `translate(${MARGIN.left},0)`)
    .call(axisLeft(y).ticks(ticks, format).tickSize(-(width - MARGIN.left - MARGIN.right)))
    .call(g => g.select(".domain").remove());
}

// --- open issues and PRs over time ---------------------------------------------

const SERIES = [
  { key: "issues", cls: "sphinx-history-issues" },
  { key: "prs", cls: "sphinx-history-prs" },
] as const;

interface HistoryPoint { date: Date; issues: number; prs: number }

function renderHistory(history: SphinxData["history"]): void {
  const root = document.getElementById("sphinx-history");
  if (!root || !history) return;
  const chart = byId("sphinx-history-chart");
  const dateEl = byId("sphinx-history-date");
  const values = Object.fromEntries(SERIES.map(s => [s.key, byId(`sphinx-history-${s.key}`)]));

  const start = utcParse("%Y-%m-%d")(history.start)!;
  const points = history.issues.map((issues, i): HistoryPoint => ({
    date: new Date(start.getTime() + i * history.step * DAY),
    issues,
    prs: history.prs[i],
  }));
  const last = points[points.length - 1];
  const byDate = bisector((p: HistoryPoint) => p.date).center;
  const onReset = touchReset(chart);

  function show(p: HistoryPoint): void {
    SERIES.forEach(s => { values[s.key].textContent = p[s.key].toLocaleString(); });
    dateEl.textContent = fmtDate(p.date);
  }

  function draw() {
    const { svg, width, height } = svgFor(chart);
    const x = scaleTime().domain([points[0].date, last.date]).range([MARGIN.left, width - MARGIN.right]);
    const y = scaleLinear()
      .domain([0, max(points, p => Math.max(p.issues, p.prs)) ?? 0]).nice()
      .range([height - MARGIN.bottom, MARGIN.top]);

    svg.append("g")
      .attr("class", "sphinx-chart-axis")
      .attr("transform", `translate(0,${height - MARGIN.bottom})`)
      .call(axisBottom(x).ticks(Math.max(2, Math.floor(width / 90))).tickSizeOuter(0));
    yAxis(svg, y, width, 5);

    SERIES.forEach(s => {
      svg.append("path")
        .datum(points)
        .attr("class", `sphinx-chart-line ${s.cls}`)
        .attr("d", line<HistoryPoint>().x(p => x(p.date)).y(p => y(p[s.key])));
    });

    const focus = svg.append("g").attr("class", "sphinx-chart-focus").style("display", "none");
    const rule = focus.append("line").attr("y1", MARGIN.top).attr("y2", height - MARGIN.bottom);
    const dots = SERIES.map(s => focus.append("circle").attr("r", 4).attr("class", s.cls));
    const reset = () => {
      focus.style("display", "none");
      show(last);
    };
    onReset(reset);

    overlay(svg, width, height)
      .on("pointermove pointerdown", (event: PointerEvent) => {
        const [mx] = pointer(event, svg.node());
        const p = points[byDate(points, x.invert(mx))];
        focus.style("display", null);
        rule.attr("x1", x(p.date)).attr("x2", x(p.date));
        dots.forEach((dot, i) => dot.attr("cx", x(p.date)).attr("cy", y(p[SERIES[i].key])));
        show(p);
      })
      .on("pointerleave", (event: PointerEvent) => {
        if (event.pointerType === "mouse") reset();
      });
  }

  show(last);
  responsive(chart, draw);
}

// --- new packages per year -----------------------------------------------------

/** New packages in a year, by type. */
type GrowthRow = { year: number } & Record<PackageType, number>;

function renderGrowth(packages: SphinxPackage[]): void {
  const chartEl = document.getElementById("sphinx-growth-chart");
  if (!chartEl) return;
  const chart: HTMLElement = chartEl;
  const yearEl = byId("sphinx-growth-year");
  const values = Object.fromEntries(TYPES.map(t => [t, byId(`sphinx-growth-${t}`)]));

  const dated = packages.filter((p): p is SphinxPackage & { f: number } => Boolean(p.f));
  const [first, last] = extent(dated, p => p.f) as [number, number];
  const rows: GrowthRow[] = [];
  for (let year = first; year <= last; year++) {
    rows.push(Object.fromEntries([["year", year], ...TYPES.map(t => [t, 0])]) as GrowthRow);
  }
  dated.forEach(p => { rows[p.f - first][p.t] += 1; });
  const totals = Object.fromEntries(TYPES.map(t => [t, rows.reduce((sum, r) => sum + r[t], 0)])) as Record<PackageType, number>;
  const layers = stack<GrowthRow, PackageType>().keys(TYPES)(rows);
  const onReset = touchReset(chart);

  function show(row: GrowthRow | null): void {
    TYPES.forEach(t => { values[t].textContent = (row || totals)[t].toLocaleString(); });
    const count = row ? TYPES.reduce((sum, t) => sum + row[t], 0) : null;
    yearEl.textContent = row ? `${row.year}: ${count} new` : "All years";
  }

  function draw() {
    const { svg, width, height } = svgFor(chart);
    const x = scaleBand<number>().domain(rows.map(r => r.year)).range([MARGIN.left, width - MARGIN.right]).padding(0.15);
    const y = scaleLinear()
      .domain([0, max(layers[layers.length - 1], d => d[1]) ?? 0]).nice()
      .range([height - MARGIN.bottom, MARGIN.top]);
    // label every nth year so they don't collide on phones
    const every = Math.ceil(rows.length / Math.max(1, Math.floor((width - MARGIN.left) / 40)));

    svg.append("g")
      .attr("class", "sphinx-chart-axis")
      .attr("transform", `translate(0,${height - MARGIN.bottom})`)
      .call(axisBottom(x).tickValues(rows.map(r => r.year).filter(year => (last - year) % every === 0))
        .tickSizeOuter(0));
    yAxis(svg, y, width, 5);

    const bars = svg.append("g").attr("class", "sphinx-chart-bars");
    layers.forEach(layer => {
      bars.append("g")
        .attr("class", `sphinx-type-${layer.key}`)
        .selectAll("rect")
        .data(layer)
        .join("rect")
        .attr("x", d => x(d.data.year)!)
        .attr("y", d => y(d[1]))
        .attr("width", x.bandwidth())
        .attr("height", d => y(d[0]) - y(d[1]));
    });

    const reset = () => {
      bars.selectAll("rect").classed("is-dim", false);
      show(null);
    };
    onReset(reset);

    overlay(svg, width, height)
      .on("pointermove pointerdown", (event: PointerEvent) => {
        const [mx] = pointer(event, svg.node());
        const i = Math.max(0, Math.min(rows.length - 1, Math.floor((mx - x.range()[0]) / x.step())));
        bars.selectAll<SVGRectElement, { data: GrowthRow }>("rect").classed("is-dim", d => d.data.year !== rows[i].year);
        show(rows[i]);
      })
      .on("pointerleave", (event: PointerEvent) => {
        if (event.pointerType === "mouse") reset();
      });
  }

  responsive(chart, draw);
}

// --- stars against downloads ---------------------------------------------------

/** A package on the scatter: x downloads and y stars, both at least 1 for the log scales. */
// (x and y replace the package's x, its inactive reason; inactive packages aren't plotted)
type Dot = Omit<SphinxPackage, "x"> & { st: number; x: number; y: number; active: Date | null };

function renderScatter(packages: SphinxPackage[], generated: string): void {
  const chartEl = document.getElementById("sphinx-scatter-chart");
  if (!chartEl) return;
  const chart: HTMLElement = chartEl;
  const note = byId("sphinx-scatter-note");
  const buttons = document.querySelectorAll<HTMLElement>("#sphinx-scatter-ranges button");
  const asOf = utcParse("%Y-%m-%d")(generated.slice(0, 10))!;
  const toggles = document.querySelectorAll<HTMLElement>("#sphinx-scatter .sphinx-trend-toggle");
  let years = 0;
  const hidden = new Set<string>();
  // log scales can't show 0; those sit on the axis at 1
  const all = packages
    // bundled with Sphinx: their downloads are Sphinx's, so they'd only skew the chart.
    // A repository's stars show once, on its most downloaded package (build.py's "sr")
    .filter((p): p is SphinxPackage & { st: number } => p.st !== null && p.st !== undefined && !p.b && !p.sr)
    .map((p): Dot => ({ ...p, x: Math.max(p.dl, 1), y: Math.max(p.st, 1), active: p.act ? utcParse("%Y-%m-%d")(p.act) : null }));
  let points = all;
  const onReset = touchReset(chart);
  const powers = (lo: number, hi: number) => {
    const out: number[] = [];
    for (let v = 1; v <= hi; v *= 10) if (v >= lo) out.push(v);
    return out;
  };

  function draw() {
    const from = years ? new Date(asOf.getTime() - years * 365.25 * DAY) : null;
    points = all.filter(p => !hidden.has(p.t) && (!from || (p.active && p.active >= from)));
    note.textContent = `${points.length.toLocaleString()} packages`;
    const { svg, width, height } = svgFor(chart);
    const margin = { ...MARGIN, bottom: 36, left: 46 };
    // scales from every package, so the axes stay put when the filter changes
    const x = scaleLog().domain([1, max(all, p => p.x) ?? 1]).nice().range([margin.left, width - margin.right]);
    const y = scaleLog().domain([1, max(all, p => p.y) ?? 1]).nice().range([height - margin.bottom, margin.top]);
    const [xLo, xHi] = x.domain();
    const xTicks = powers(xLo, xHi).filter((v, i, all) => width > 480 || i % 2 === 0 || i === all.length - 1);

    svg.append("g")
      .attr("class", "sphinx-chart-axis")
      .attr("transform", `translate(0,${height - margin.bottom})`)
      .call(axisBottom(x).tickValues(xTicks).tickFormat(d => human(+d)).tickSizeOuter(0));
    svg.append("g")
      .attr("class", "sphinx-chart-axis sphinx-chart-grid")
      .attr("transform", `translate(${margin.left},0)`)
      .call(axisLeft(y).tickValues(powers(y.domain()[0], y.domain()[1])).tickFormat(d => human(+d))
        .tickSize(-(width - margin.left - margin.right)))
      .call(g => g.select(".domain").remove());
    svg.append("text")
      .attr("class", "sphinx-chart-axis-label")
      .attr("x", width - margin.right)
      .attr("y", height - 4)
      .attr("text-anchor", "end")
      .text("Downloads / month →");
    svg.append("text")
      .attr("class", "sphinx-chart-axis-label")
      .attr("x", margin.left + 4)
      .attr("y", margin.top + 10)
      .text("↑ Stars");

    svg.append("g")
      .attr("class", "sphinx-chart-dots")
      .selectAll("circle")
      .data(points)
      .join("circle")
      .attr("class", p => `sphinx-type-${p.t}`)
      .attr("cx", p => x(p.x))
      .attr("cy", p => y(p.y))
      .attr("r", 3);

    const ring = svg.append("circle").attr("class", "sphinx-chart-ring").attr("r", 6).style("display", "none");
    const tip = chartTip(chart);
    const fillTip = (p: Dot, cx: number, cy: number) => showTip(tip, {
      swatch: `sphinx-type-${p.t}`,
      title: p.n,
      lines: [
        `${human(p.dl)} downloads/mo`,
        `${human(p.st)} star${p.st === 1 ? "" : "s"}`,
        ...(p.active ? [`Active ${fmtMonth(p.active)}`] : []),
      ],
    }, cx, cy, width, height);
    const delaunay = Delaunay.from(points, p => x(p.x), p => y(p.y));
    let current: Dot | null = null;
    let tapped: Dot | null = null;
    const reset = () => {
      ring.style("display", "none");
      tip.style.display = "none";
      current = null;
      tapped = null;
    };
    onReset(reset);

    svg.append("rect")
      .attr("class", "sphinx-chart-overlay")
      .attr("x", margin.left)
      .attr("y", margin.top)
      .attr("width", width - margin.left - margin.right)
      .attr("height", height - margin.top - margin.bottom)
      .on("pointermove pointerdown", function (this: SVGRectElement, event: PointerEvent) {
        if (!points.length) return;
        const [mx, my] = pointer(event, svg.node());
        current = points[delaunay.find(mx, my)];
        ring.style("display", null).attr("cx", x(current.x)).attr("cy", y(current.y));
        fillTip(current, x(current.x), y(current.y));
        select(this).classed("is-link", event.pointerType === "mouse");
      })
      .on("pointerleave", (event: PointerEvent) => {
        if (event.pointerType === "mouse") reset();
      })
      // a mouse click opens the package; on touch, the first tap shows its tooltip and a
      // second tap on the same dot opens it
      .on("click", (event: PointerEvent) => {
        if (!current) return;
        if (event.pointerType === "mouse" || current === tapped) window.location.href = `/sphinx/${current.s}`;
        tapped = current;
      });
  }

  // legend entries show or hide a type's dots
  toggles.forEach(toggle => toggle.addEventListener("click", () => {
    const type = toggle.dataset.type!;
    if (hidden.has(type)) hidden.delete(type); else hidden.add(type);
    toggle.setAttribute("aria-pressed", String(!hidden.has(type)));
    draw();
  }));

  buttons.forEach(button => button.addEventListener("click", () => {
    years = Number(button.dataset.years);
    buttons.forEach(b => b.setAttribute("aria-pressed", String(b === button)));
    draw();
  }));

  responsive(chart, draw);
}

// --- packages by total score ---------------------------------------------------

// our score, or with OpenSSF Scorecard results, a toggle to their scores: one histogram, counts by
// whole score 0-10. Each source's heading, noun and how-to text come from the page (data-source)
interface ScoreRow { score: number; count: number }
type ScoreSource = "usage" | "ossf";

function renderScores(scores: SphinxData["scores"], ossf: SphinxData["ossf"]): void {
  const rootEl = document.getElementById("sphinx-scores");
  if (!rootEl || !scores) return;
  const root: HTMLElement = rootEl;
  const chart = byId("sphinx-scores-chart");
  const countEl = byId("sphinx-scores-count");
  const noteEl = byId("sphinx-scores-note");
  const nounEl = byId("sphinx-scores-noun");
  const heading = byId("sphinx-scores-heading");
  const buttons = root.querySelectorAll<HTMLElement>(".sphinx-chart-ranges button");
  // the ossf toggle is only on the page when sphinx.json has OpenSSF results
  const sources: Record<ScoreSource, { data: ScoreTotals; label: (row: ScoreRow) => string }> = {
    usage: { data: scores, label: row => `Score ${row.score}` },
    ossf: { data: ossf!, label: row => row.score === 10 ? "Score 10" : `Score ${row.score} to ${row.score}.9` },
  };
  let source: ScoreSource = "usage";
  let rows: ScoreRow[];
  const onReset = touchReset(chart);

  function show(row: ScoreRow | null): void {
    const { data, label } = sources[source];
    countEl.textContent = (row ? row.count : data.count).toLocaleString();
    noteEl.textContent = row ? label(row) : "All scores";
  }

  function pick(name: ScoreSource): void {
    source = name;
    rows = sources[name].data.total.map((count, score) => ({ score, count }));
    buttons.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.source === name)));
    root.querySelectorAll<HTMLElement>("[data-source-text]").forEach(el => { el.hidden = el.dataset.sourceText !== name; });
    heading.textContent = heading.dataset[name] ?? "";
    nounEl.textContent = nounEl.dataset[name] ?? "";
    chart.setAttribute("aria-label", chart.dataset[name] ?? "");
    show(null);
  }

  function draw() {
    const { svg, width, height } = svgFor(chart);
    const x = scaleBand<number>().domain(rows.map(r => r.score)).range([MARGIN.left, width - MARGIN.right]).padding(0.15);
    const y = scaleLinear()
      .domain([0, max(rows, r => r.count) ?? 0]).nice()
      .range([height - MARGIN.bottom, MARGIN.top]);

    svg.append("g")
      .attr("class", "sphinx-chart-axis")
      .attr("transform", `translate(0,${height - MARGIN.bottom})`)
      .call(axisBottom(x).tickSizeOuter(0));
    yAxis(svg, y, width, 5);

    const bars = svg.append("g").attr("class", "sphinx-chart-bars sphinx-score-bar");
    bars.selectAll("rect")
      .data(rows)
      .join("rect")
      .attr("x", r => x(r.score)!)
      .attr("y", r => y(r.count))
      .attr("width", x.bandwidth())
      .attr("height", r => y(0) - y(r.count));

    const reset = () => {
      bars.selectAll("rect").classed("is-dim", false);
      show(null);
    };
    onReset(reset);

    overlay(svg, width, height)
      .on("pointermove pointerdown", (event: PointerEvent) => {
        const [mx] = pointer(event, svg.node());
        const i = Math.max(0, Math.min(rows.length - 1, Math.floor((mx - x.range()[0]) / x.step())));
        bars.selectAll<SVGRectElement, ScoreRow>("rect").classed("is-dim", r => r.score !== i);
        show(rows[i]);
      })
      .on("pointerleave", (event: PointerEvent) => {
        if (event.pointerType === "mouse") reset();
      });
  }

  buttons.forEach(button => button.addEventListener("click", () => {
    pick(button.dataset.source as ScoreSource);
    draw();
  }));

  pick(source);
  responsive(chart, draw);
}


// --- score breakdown by signal --------------------------------------------------

function renderPoints(scores: SphinxData["scores"]): void {
  if (!scores) return;
  // shade by share of the signal's points, so 1 of 1 reads as full
  const rows = scores.parts.map(part => ({
    label: part.label,
    segments: part.counts.map((count, points): Segment => {
      const most = part.counts.length - 1;
      return {
        count, cls: `sphinx-points-${Math.round(5 * points / most)}`,
        title: `${part.label}: ${points} of ${most} point${most === 1 ? "" : "s"}`, level: part.levels?.[points],
      };
    }),
  }));
  renderStack("sphinx-points-chart", rows, scores.count, "packages", 112);
}

// --- OpenSSF Scorecard checks ---------------------------------------------------

const OSSF_SHADES = ["sphinx-points-0", "sphinx-points-3", "sphinx-points-5"];
// the explorer's #band= values, in the order of ossf.bands, then the unscored segment
const OSSF_BAND_KEYS = ["fail", "partly", "pass", "unscored"];

function renderOssfChecks(ossf: SphinxData["ossf"]): void {
  if (!ossf) return;
  // each segment links to its packages in the explorer (older sphinx.json has no check names)
  const href = (check: OssfCheck, i: number) => check.name
    && `/sphinx/packages#check=${encodeURIComponent(check.name)}&band=${OSSF_BAND_KEYS[i]}`;
  const rows = ossf.checks.map(check => ({
    label: check.label,
    segments: [
      ...check.counts.map((count, i): Segment => ({
        count, cls: OSSF_SHADES[i], title: `${check.label}: ${ossf.bands[i].name.toLowerCase()}`, level: ossf.bands[i].level,
        href: href(check, i),
      })),
      { count: check.unscored, cls: "sphinx-ossf-unscored", title: `${check.label}: not scored`, level: "Scorecard couldn't tell",
        href: href(check, 3) },
    ],
  }));
  renderStack("sphinx-ossf-checks-chart", rows, ossf.count, "repositories", 156);
}

// one horizontal bar per row, split into segments ({count, cls, title, level, href?}) that run to `total`;
// hovering a segment names it, with its count and share. A segment with an href opens it on click;
// on touch, the first tap names it and a second tap on it opens it
interface StackRow { label: string; segments: Segment[] }
type PlacedSegment = Segment & { label: string; start: number };

function renderStack(id: string, rows: StackRow[], total: number, noun: string, left: number): void {
  const chartEl = document.getElementById(id);
  if (!chartEl) return;
  const chart: HTMLElement = chartEl;
  const segments = rows.flatMap(row => {
    let start = 0;
    return row.segments.map(seg => {
      const out: PlacedSegment = { ...seg, label: row.label, start };
      start += seg.count;
      return out;
    });
  }).filter(seg => seg.count);
  const onReset = touchReset(chart);

  function draw() {
    const { svg, width, height } = svgFor(chart);
    const tip = chartTip(chart);
    const margin = { ...MARGIN, left, bottom: 4 };
    const x = scaleLinear().domain([0, total]).range([margin.left, width - margin.right]);
    const y = scaleBand().domain(rows.map(r => r.label)).range([margin.top, height - margin.bottom])
      .padding(0.3);

    svg.append("g")
      .attr("class", "sphinx-chart-axis sphinx-chart-rows")
      .attr("transform", `translate(${margin.left},0)`)
      .call(axisLeft(y).tickSize(0).tickPadding(8))
      .call(g => g.select(".domain").remove());

    const bars = svg.append("g").attr("class", "sphinx-chart-bars sphinx-chart-segments");
    const groups = bars.selectAll("g")
      .data(segments)
      .join("g")
      .attr("class", seg => seg.cls);
    groups.append("rect")
      .attr("x", seg => x(seg.start))
      .attr("y", seg => y(seg.label)!)
      .attr("width", seg => x(seg.start + seg.count) - x(seg.start))
      .attr("height", y.bandwidth());
    // counts only where they fit
    groups.filter(seg => x(seg.start + seg.count) - x(seg.start) > 34 && y.bandwidth() >= 12)
      .append("text")
      .attr("class", "sphinx-chart-segment-label")
      .attr("x", seg => x(seg.start + seg.count / 2))
      .attr("y", seg => y(seg.label)! + y.bandwidth() / 2)
      .attr("dy", "0.35em")
      .attr("text-anchor", "middle")
      .text(seg => human(seg.count));

    let shown: PlacedSegment | null = null; // the segment the tip names
    let open = false; // whether the click that follows a pointerdown opens its segment
    const reset = () => {
      bars.selectAll("rect").classed("is-dim", false);
      tip.style.display = "none";
      shown = null;
    };
    onReset(reset);

    const segmentAt = (event: PointerEvent | MouseEvent): [number, PlacedSegment | undefined] => {
      const [mx, my] = pointer(event, svg.node());
      const label = y.domain().find(l => my >= y(l)! - y.step() * y.paddingInner() / 2 && my < y(l)! + y.step());
      const value = x.invert(mx);
      return [mx, segments.find(s => s.label === label && value >= s.start && value < s.start + s.count)];
    };

    const overlayRect = svg.append("rect")
      .attr("class", "sphinx-chart-overlay")
      .attr("x", margin.left)
      .attr("y", margin.top)
      .attr("width", width - margin.left - margin.right)
      .attr("height", height - margin.top - margin.bottom)
      .on("pointermove pointerdown", (event: PointerEvent) => {
        const [mx, seg] = segmentAt(event);
        const mouse = event.pointerType === "mouse";
        // a click opens a segment; a tap opens it only once an earlier tap has named it
        if (event.type === "pointerdown") open = Boolean(seg?.href) && (mouse || seg === shown);
        shown = seg || null;
        bars.selectAll<SVGRectElement, PlacedSegment>("rect").classed("is-dim", s => Boolean(seg) && s !== seg);
        // "" removes the inline cursor, as null did
        overlayRect.style("cursor", seg?.href ? "pointer" : "");
        if (!seg) {
          tip.style.display = "none";
          return;
        }
        // under (or over) the bar at the pointer, clear of the segment it describes
        const below = y(seg.label)! + y.bandwidth() + 2;
        showTip(tip, {
          swatch: seg.cls,
          title: seg.title,
          lines: [seg.level, `${seg.count.toLocaleString()} ${noun} (${Math.round(100 * seg.count / total)}%)`,
            seg.href && (mouse ? "Click to list its packages" : "Tap again to list its packages")]
            .filter((line): line is string => Boolean(line)),
        }, mx, below < height / 2 ? below - 10 : y(seg.label)! + 8, width, height);
      })
      .on("click", (event: MouseEvent) => {
        const [, seg] = segmentAt(event);
        if (!open || !seg?.href) return;
        if (event.metaKey || event.ctrlKey) window.open(seg.href, "_blank", "noopener");
        else window.location.href = seg.href;
      })
      .on("pointerleave", (event: PointerEvent) => {
        if (event.pointerType === "mouse") reset();
      });
  }

  responsive(chart, draw);
}

export default function renderCharts(data: SphinxData): void {
  [
    () => renderHistory(data.history),
    () => renderGrowth(data.packages),
    () => renderScatter(data.packages, data.generated),
    () => renderScores(data.scores, data.ossf),
    () => renderPoints(data.scores),
    () => renderOssfChecks(data.ossf),
  ].forEach(render => {
    // one broken chart shouldn't take the others down
    try { render(); } catch (error) { console.log(error); }
  });
}
