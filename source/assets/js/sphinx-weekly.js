// Weekly download charts on /sphinx package and category pages. build.py draws them as static
// SVG; this adds the hover readout (pointer, touch, or arrow keys).
const DAY = 24 * 60 * 60 * 1000;
const fmtWeek = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

// same as build.py's human(): 658394 -> 658.4k
function human(n) {
  if (n >= 1e6) return `${(n / 1e6).toFixed(1).replace(/\.0$/, "")}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(1).replace(/\.0$/, "")}k`;
  return String(n);
}

function weekLabel(start, i) {
  return `Week of ${fmtWeek.format(new Date(start + i * 7 * DAY))}`;
}

// matches build.py's line_path(): `top` sits 4 of 120 units below the top edge
function topPercent(value, top) {
  return `${100 - (top ? value / top : 0) * (116 / 120) * 100}%`;
}

// same as build.py's line_path()
function linePath(values, top, width, height) {
  return "M" + values.map((v, i) => `${(i * width / (values.length - 1)).toFixed(1)},${(height - (top ? v / top : 0) * (height - 4)).toFixed(1)}`).join(" L");
}

// a round step for about `n` gridlines up to `peak`: 1, 2, 2.5 or 5 times a power of ten
function niceStep(peak, n = 4) {
  const raw = peak / n;
  const power = 10 ** Math.floor(Math.log10(raw));
  const f = raw / power;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * power;
}

function marker(plot, cls) {
  const el = document.createElement("span");
  el.className = cls;
  plot.append(el);
  return el;
}

// Pointer, touch and keyboard input on a plot, reported as a week index (null = none).
function scrub(plot, last, show) {
  let current = null;
  const set = i => { current = i; show(i); };
  const fromPointer = event => {
    const rect = plot.getBoundingClientRect();
    const frac = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    set(Math.round(frac * last));
  };
  plot.addEventListener("pointermove", fromPointer);
  plot.addEventListener("pointerdown", fromPointer);
  plot.addEventListener("pointerleave", event => { if (event.pointerType === "mouse") set(null); });
  plot.addEventListener("blur", () => set(null));
  plot.addEventListener("keydown", event => {
    const step = { ArrowLeft: -1, ArrowRight: 1, Home: -Infinity, End: Infinity }[event.key];
    if (step === undefined) return;
    event.preventDefault();
    set(current === null ? last : Math.min(last, Math.max(0, current + step)));
  });
  return () => current;
}

// package page: one series
document.querySelectorAll(".sphinx-weekly[data-counts]").forEach(figure => {
  const counts = figure.dataset.counts.split(",").map(Number);
  const start = Date.parse(`${figure.dataset.start}T00:00:00Z`);
  const plot = figure.querySelector(".sphinx-weekly-plot");
  const readout = figure.querySelector(".sphinx-weekly-readout");
  const hint = readout.textContent;
  const peak = Math.max(...counts);
  const last = counts.length - 1;
  const rule = marker(plot, "sphinx-weekly-rule");
  const dot = marker(plot, "sphinx-weekly-dot");

  scrub(plot, last, i => {
    figure.classList.toggle("is-active", i !== null);
    if (i === null) {
      readout.textContent = hint;
      return;
    }
    rule.style.left = dot.style.left = `${(100 * i) / last}%`;
    dot.style.top = topPercent(counts[i], peak);
    readout.textContent = `${weekLabel(start, i)}: ${human(counts[i])} downloads`;
  });
});

// category page: the top packages' weekly downloads; legend buttons hide lines, and the
// scale follows the lines still shown
document.querySelectorAll(".sphinx-trend[data-trend]").forEach(figure => {
  const data = JSON.parse(figure.dataset.trend);
  const start = Date.parse(`${data.start}T00:00:00Z`);
  const plot = figure.querySelector(".sphinx-trend-plot");
  const readout = figure.querySelector(".sphinx-trend-readout");
  const grid = figure.querySelector(".sphinx-trend-grid");
  const xaxis = figure.querySelector(".sphinx-trend-xaxis");
  const legend = [...figure.querySelectorAll(".sphinx-trend-toggle")];
  const paths = [...figure.querySelectorAll(".sphinx-trend-line")];
  const [, , width, height] = figure.querySelector("svg").getAttribute("viewBox").split(" ").map(Number);
  const visible = data.series.map(() => true);
  let peak = data.peak;
  const last = data.series[0].counts.length - 1;
  const rule = marker(plot, "sphinx-weekly-rule");
  const dots = data.series.map((_, n) => marker(plot, `sphinx-weekly-dot sphinx-trend-dot sphinx-trend-${n + 1}`));
  // hover tooltip: the week's visible packages, most downloaded first
  const tip = marker(plot, "sphinx-trend-tip");
  tip.setAttribute("aria-hidden", "true"); // the screen reader readout says the same

  // y gridlines at round values; redrawn when hiding a line changes the scale
  function yTicks() {
    const step = niceStep(peak);
    const ticks = [];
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

  function fillTip(i) {
    const title = document.createElement("div");
    title.className = "sphinx-trend-tip-title";
    title.textContent = weekLabel(start, i);
    const rows = data.series.map((s, n) => ({ s, n })).filter(({ n }) => visible[n])
      .sort((a, b) => b.s.counts[i] - a.s.counts[i])
      .map(({ s, n }) => {
        const row = document.createElement("div");
        const swatch = document.createElement("span");
        swatch.className = `sphinx-chart-swatch sphinx-trend-${n + 1}`;
        const value = document.createElement("b");
        value.textContent = human(s.counts[i]);
        row.append(swatch, ` ${s.name} `, value);
        return row;
      });
    tip.replaceChildren(title, ...rows);
    readout.textContent = `${title.textContent}: ${rows.map(row => row.textContent.trim()).join(", ")}`;
    // beside the rule, flipped to its left on the right half so it stays inside the chart
    const left = i > last / 2;
    tip.style.left = `${(100 * i) / last}%`;
    tip.classList.toggle("is-left", left);
  }

  function show(i) {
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
  }

  yTicks();
  const current = scrub(plot, last, show);
  legend.forEach((button, n) => button.addEventListener("click", () => {
    // keep at least one line
    if (visible[n] && visible.filter(Boolean).length === 1) return;
    visible[n] = !visible[n];
    button.setAttribute("aria-pressed", String(visible[n]));
    redraw();
    show(current());
  }));
});
