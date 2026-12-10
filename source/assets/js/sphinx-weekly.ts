import { human } from './sphinx-format.ts';
import { find } from './modules/utils/dom.ts';

/** data-trend on a trend figure, written by build.py */
interface TrendData {
  /** first week, YYYY-MM-DD */
  start: string;
  peak: number;
  series: { name: string; counts: number[]; color?: number }[];
}

/** One entry of data-events on a release timeline, written by build.py */
interface TimelineEvent {
  /** position along the track, 0-100 */
  pos: number;
  label: string;
  /** display date */
  date: string;
  /** YYYY-MM-DD */
  day: string;
  /** the last push to the repository rather than a release */
  commit?: boolean;
  major?: boolean;
}

/** Arrow-key steps for scrubbing a chart */
const STEPS: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, Home: -Infinity, End: Infinity };

// Weekly download charts on /sphinx package and category pages, and the package page release
// timeline. build.py draws them as static markup; this adds the hover readout (pointer, touch,
// or arrow keys).
const DAY = 24 * 60 * 60 * 1000;
const fmtWeek = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

function weekLabel(start: number, i: number): string {
  return `Week of ${fmtWeek.format(new Date(start + i * 7 * DAY))}`;
}

// matches build.py's line_path(): `top` sits 4 of 120 units below the top edge
function topPercent(value: number, top: number): string {
  return `${100 - (top ? value / top : 0) * (116 / 120) * 100}%`;
}

// same as build.py's line_path()
function linePath(values: number[], top: number, width: number, height: number): string {
  return "M" + values.map((v, i) => `${(i * width / (values.length - 1)).toFixed(1)},${(height - (top ? v / top : 0) * (height - 4)).toFixed(1)}`).join(" L");
}

// a round step for about `n` gridlines up to `peak`: 1, 2, 2.5 or 5 times a power of ten
function niceStep(peak: number, n = 4): number {
  const raw = peak / n;
  const power = 10 ** Math.floor(Math.log10(raw));
  const f = raw / power;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * power;
}

function marker(plot: HTMLElement, cls: string): HTMLElement {
  const el = document.createElement("span");
  el.className = cls;
  plot.append(el);
  return el;
}

// Pointer, touch and keyboard input on a plot, reported as a week index (null = none).
function scrub(plot: HTMLElement, last: number, show: (i: number | null) => void): () => number | null {
  let current: number | null = null;
  const set = (i: number | null) => { current = i; show(i); };
  const fromPointer = (event: PointerEvent) => {
    const rect = plot.getBoundingClientRect();
    const frac = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    set(Math.round(frac * last));
  };
  plot.addEventListener("pointermove", fromPointer);
  plot.addEventListener("pointerdown", fromPointer);
  plot.addEventListener("pointerleave", event => { if (event.pointerType === "mouse") set(null); });
  plot.addEventListener("blur", () => set(null));
  plot.addEventListener("keydown", event => {
    const step = STEPS[event.key];
    if (step === undefined) return;
    event.preventDefault();
    set(current === null ? last : Math.min(last, Math.max(0, current + step)));
  });
  return () => current;
}

// trend.html.j2 (package and category pages): weekly downloads, one line per package; on
// category pages, legend buttons hide lines and the scale follows the lines still shown
document.querySelectorAll<HTMLElement>(".sphinx-trend[data-trend]").forEach(figure => {
  const data: TrendData = JSON.parse(figure.dataset.trend!);
  const start = Date.parse(`${data.start}T00:00:00Z`);
  const plot = find(figure, ".sphinx-trend-plot");
  const readout = find(figure, ".sphinx-trend-readout");
  const grid = find(figure, ".sphinx-trend-grid");
  const xaxis = find(figure, ".sphinx-trend-xaxis");
  const legend = [...figure.querySelectorAll<HTMLElement>(".sphinx-trend-toggle")];
  const paths = [...figure.querySelectorAll<SVGPathElement>(".sphinx-trend-line")];
  const [, , width, height] = find<SVGSVGElement>(figure, "svg").getAttribute("viewBox")!.split(" ").map(Number);
  const area = find<SVGPathElement>(figure, ".sphinx-trend-area");
  // lines whose legend button starts off (a package page's dependents) start hidden
  const visible = data.series.map(() => true);
  legend.forEach((button, n) => {
    if (button.getAttribute("aria-pressed") !== "false") return;
    (button.dataset.series ? button.dataset.series.split(",").map(Number) : [n]).forEach(i => { visible[i] = false; });
  });
  let peak = data.peak;
  const last = data.series[0].counts.length - 1;
  const rule = marker(plot, "sphinx-weekly-rule");
  const color = (n: number) => data.series[n].color ?? n + 1;
  const dots = data.series.map((_, n) => marker(plot, `sphinx-weekly-dot sphinx-trend-dot sphinx-trend-${color(n)}`));
  // hover tooltip: the week's visible packages, most downloaded first
  const tip = marker(plot, "sphinx-trend-tip");
  tip.setAttribute("aria-hidden", "true"); // the screen reader readout says the same

  // y gridlines at round values; redrawn when hiding a line changes the scale
  function yTicks() {
    const step = niceStep(peak);
    const ticks: HTMLElement[] = [];
    for (let v = step; v <= peak; v += step) {
      const line = document.createElement("span");
      line.className = "sphinx-trend-gridline";
      line.style.top = topPercent(v, peak);
      const label = document.createElement("span");
      label.className = "sphinx-trend-ylabel";
      label.style.top = topPercent(v, peak);
      label.textContent = human(v);
      ticks.push(line, label);
    }
    grid.replaceChildren(...ticks);
  }

  // x labels at every third month's first week, clear of the start and end labels
  (function xTicks() {
    const months = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" });
    const first = new Date(start).getUTCMonth();
    for (let i = 1; i <= last; i++) {
      const d = new Date(start + i * 7 * DAY);
      const frac = i / last;
      if (d.getUTCDate() > 7 || (d.getUTCMonth() - first + 12) % 3 || frac < .12 || frac > .88) continue;
      const label = document.createElement("span");
      label.className = "sphinx-trend-xtick";
      label.style.left = `${100 * frac}%`;
      label.textContent = months.format(d);
      xaxis.append(label);
    }
  }());

  function fillTip(i: number): void {
    const title = document.createElement("div");
    title.className = "sphinx-trend-tip-title";
    title.textContent = weekLabel(start, i);
    const rows = data.series.map((s, n) => ({ s, n })).filter(({ n }) => visible[n])
      .sort((a, b) => b.s.counts[i] - a.s.counts[i])
      .map(({ s, n }) => {
        const row = document.createElement("div");
        const swatch = document.createElement("span");
        swatch.className = `sphinx-chart-swatch sphinx-trend-${color(n)}`;
        const value = document.createElement("b");
        value.textContent = human(s.counts[i]);
        row.append(swatch, ` ${s.name} `, value);
        return row;
      });
    tip.replaceChildren(title, ...rows);
    readout.textContent = `${title.textContent}: ${rows.map(row => (row.textContent ?? '').trim()).join(", ")}`;
    // beside the rule, flipped to its left on the right half so it stays inside the chart
    const left = i > last / 2;
    tip.style.left = `${(100 * i) / last}%`;
    tip.classList.toggle("is-left", left);
  }

  function show(i: number | null): void {
    figure.classList.toggle("is-active", i !== null);
    data.series.forEach((s, n) => {
      dots[n].hidden = !visible[n];
      if (i === null) return;
      dots[n].style.left = `${(100 * i) / last}%`;
      dots[n].style.top = topPercent(s.counts[i], peak);
    });
    if (i !== null) {
      rule.style.left = `${(100 * i) / last}%`;
      fillTip(i);
    } else {
      readout.textContent = "";
    }
  }

  function redraw() {
    peak = Math.max(...data.series.filter((_, n) => visible[n]).flatMap(s => s.counts));
    yTicks();
    data.series.forEach((s, n) => {
      paths[n].style.display = visible[n] ? "" : "none";
      if (visible[n]) paths[n].setAttribute("d", linePath(s.counts, peak, width, height));
    });
    // fill under the first line only while it's the only one showing
    const alone = visible[0] && visible.filter(Boolean).length === 1;
    area.style.display = alone ? "" : "none";
    if (alone) area.setAttribute("d", `${linePath(data.series[0].counts, peak, width, height)} L${width},${height} L0,${height} Z`);
  }

  redraw();
  const current = scrub(plot, last, show);
  // each button shows or hides its lines (on package pages, one button covers all the dependents)
  legend.forEach((button, n) => button.addEventListener("click", () => {
    const lines = button.dataset.series ? button.dataset.series.split(",").map(Number) : [n];
    const on = !lines.every(i => visible[i]);
    // keep at least one line
    if (!on && visible.every((v, i) => !v || lines.includes(i))) return;
    lines.forEach(i => { visible[i] = on; });
    button.setAttribute("aria-pressed", String(on));
    redraw();
    show(current());
  }));
});

// release timeline (package pages): the release or last commit nearest the pointer, with its date
// and the gap since the release before
document.querySelectorAll<HTMLElement>(".sphinx-timeline-track[data-events]").forEach(track => {
  const events: TimelineEvent[] = JSON.parse(track.dataset.events!);
  const releases = events.filter(e => !e.commit);
  const marks = [...track.querySelectorAll(".sphinx-timeline-tick, .sphinx-timeline-commit")];
  const tip = find(track, ".sphinx-timeline-tip");
  const rule = find(track, ".sphinx-timeline-rule");
  const readout = find(track.closest("section")!, ".sphinx-timeline-readout");
  // date order, for the arrow keys (the last commit can fall between releases)
  const order = events.map((_, i) => i).sort((a, b) => events[a].pos - events[b].pos);
  let current: number | null = null;

  function detail(e: TimelineEvent): string {
    if (e.commit) return "Latest push to the repository";
    const n = releases.indexOf(e);
    const prev = releases[n - 1];
    const text = `Release ${n + 1} of ${releases.length}`;
    if (!prev) return `${text} · first release`;
    const days = Math.round((Date.parse(e.day) - Date.parse(prev.day)) / DAY);
    if (days === 0) return `${text} · same day as ${prev.label}`;
    return `${text} · ${days} day${days === 1 ? "" : "s"} after ${prev.label}`;
  }

  function show(i: number | null): void {
    current = i;
    marks.forEach((mark, n) => mark.classList.toggle("is-on", n === i));
    track.classList.toggle("is-active", i !== null);
    if (i === null) {
      readout.textContent = "";
      return;
    }
    const e = events[i];
    const title = document.createElement("b");
    title.textContent = e.label;
    const note = document.createElement("small");
    note.textContent = detail(e);
    tip.replaceChildren(title, `${e.major ? " (major)" : ""} · ${e.date}`, note);
    // kept clear of the card's edges
    tip.style.left = `${Math.min(85, Math.max(15, e.pos))}%`;
    rule.style.left = `${e.pos}%`;
    readout.textContent = `${e.label}, ${e.date}. ${note.textContent}`;
  }

  const nearest = (x: number) => events.reduce((best, e, i) => (Math.abs(e.pos - x) < Math.abs(events[best].pos - x) ? i : best), 0);
  const fromPointer = (event: PointerEvent) => {
    const rect = track.getBoundingClientRect();
    show(nearest((100 * (event.clientX - rect.left)) / rect.width));
  };
  track.addEventListener("pointermove", fromPointer);
  track.addEventListener("pointerdown", fromPointer);
  track.addEventListener("pointerleave", event => { if (event.pointerType === "mouse") show(null); });
  track.addEventListener("blur", () => show(null));
  track.addEventListener("keydown", event => {
    const step = STEPS[event.key];
    if (step === undefined) return;
    event.preventDefault();
    const at = current === null ? order.length - 1 : order.indexOf(current) + step;
    show(order[Math.min(order.length - 1, Math.max(0, at))]);
  });
});

