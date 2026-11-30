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

function weekLabel(start, i, last) {
  return `Week of ${fmtWeek.format(new Date(start + i * 7 * DAY))}${i === last ? " (so far)" : ""}`;
}

// matches build.py's line_path(): `top` sits 4 of 120 units below the top edge
function topPercent(value, top) {
  return `${100 - (top ? value / top : 0) * (116 / 120) * 100}%`;
}

// same as build.py's line_path()
function linePath(values, top, width, height) {
  return "M" + values.map((v, i) => `${(i * width / (values.length - 1)).toFixed(1)},${(height - (top ? v / top : 0) * (height - 4)).toFixed(1)}`).join(" L");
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
    readout.textContent = `${weekLabel(start, i, last)}: ${human(counts[i])} downloads`;
  });
});

// category page: the top packages' weekly downloads; legend buttons hide lines, and the
// scale follows the lines still shown
document.querySelectorAll(".sphinx-trend[data-trend]").forEach(figure => {
  const data = JSON.parse(figure.dataset.trend);
  const start = Date.parse(`${data.start}T00:00:00Z`);
  const plot = figure.querySelector(".sphinx-trend-plot");
  const dateEl = figure.querySelector(".sphinx-trend-date");
  const legend = [...figure.querySelectorAll(".sphinx-trend-toggle")];
  const paths = [...figure.querySelectorAll(".sphinx-trend-line")];
  const topEl = figure.querySelector(".sphinx-trend-top");
  const [, , width, height] = figure.querySelector("svg").getAttribute("viewBox").split(" ").map(Number);
  const visible = data.series.map(() => true);
  let peak = data.peak;
  const last = data.series[0].counts.length - 1;
  const resting = last - 1; // the latest full week
  const rule = marker(plot, "sphinx-weekly-rule");
  const dots = data.series.map((_, n) => marker(plot, `sphinx-weekly-dot sphinx-trend-dot sphinx-trend-${n + 1}`));

  function show(i) {
    figure.classList.toggle("is-active", i !== null);
    const week = i === null ? resting : i;
    dateEl.textContent = weekLabel(start, week, last);
    data.series.forEach((s, n) => {
      legend[n].querySelector("b").textContent = human(s.counts[week]);
      dots[n].hidden = !visible[n];
      if (i === null) return;
      dots[n].style.left = `${(100 * i) / last}%`;
      dots[n].style.top = topPercent(s.counts[i], peak);
    });
    if (i !== null) rule.style.left = `${(100 * i) / last}%`;
  }

  function redraw() {
    peak = Math.max(...data.series.filter((_, n) => visible[n]).flatMap(s => s.counts));
    topEl.textContent = human(peak);
    data.series.forEach((s, n) => {
      paths[n].style.display = visible[n] ? "" : "none";
      if (visible[n]) paths[n].setAttribute("d", linePath(s.counts, peak, width, height));
    });
  }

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
