import {
  select, pointer, scaleTime, scaleLinear, axisBottom, axisLeft, line, bisector, max, timeFormat, utcParse,
} from 'd3';

// /sphinx: open issues and PRs in sphinx-doc/sphinx over time, from sphinx.json's
// "history" (build.py's history_series). Hovering a week shows its counts in the legend.

const HEIGHT = 240;
const MARGIN = { top: 10, right: 10, bottom: 24, left: 40 };
const SERIES = [
  { key: "issues", cls: "sphinx-history-issues" },
  { key: "prs", cls: "sphinx-history-prs" },
];
const fmtDate = timeFormat("%b %-d, %Y");

export default function renderHistory(history) {
  const root = document.getElementById("sphinx-history");
  if (!root || !history) return;
  const chart = document.getElementById("sphinx-history-chart");
  const dateEl = document.getElementById("sphinx-history-date");
  const values = Object.fromEntries(SERIES.map(s => [s.key, document.getElementById(`sphinx-history-${s.key}`)]));
  const buttons = root.querySelectorAll(".sphinx-history-ranges button");

  const start = utcParse("%Y-%m-%d")(history.start);
  const DAY = 864e5;
  const points = history.issues.map((issues, i) => ({
    date: new Date(start.getTime() + i * history.step * DAY),
    issues,
    prs: history.prs[i],
  }));
  const last = points[points.length - 1];
  const byDate = bisector(p => p.date).center;
  let years = 0;

  function show(p) {
    SERIES.forEach(s => { values[s.key].textContent = p[s.key].toLocaleString(); });
    dateEl.textContent = fmtDate(p.date);
  }

  function draw() {
    const width = chart.clientWidth;
    const from = years ? new Date(last.date.getTime() - years * 365.25 * DAY) : points[0].date;
    const visible = points.filter(p => p.date >= from);
    const x = scaleTime().domain([visible[0].date, last.date]).range([MARGIN.left, width - MARGIN.right]);
    const y = scaleLinear()
      .domain([0, max(visible, p => Math.max(p.issues, p.prs))]).nice()
      .range([HEIGHT - MARGIN.bottom, MARGIN.top]);

    select(chart).selectAll("*").remove();
    const svg = select(chart).append("svg")
      .attr("viewBox", `0 0 ${width} ${HEIGHT}`)
      .attr("width", width)
      .attr("height", HEIGHT)
      .attr("aria-hidden", "true");

    svg.append("g")
      .attr("class", "sphinx-history-axis")
      .attr("transform", `translate(0,${HEIGHT - MARGIN.bottom})`)
      .call(axisBottom(x).ticks(Math.max(2, Math.floor(width / 90))).tickSizeOuter(0));
    svg.append("g")
      .attr("class", "sphinx-history-axis sphinx-history-grid")
      .attr("transform", `translate(${MARGIN.left},0)`)
      .call(axisLeft(y).ticks(5).tickSize(-(width - MARGIN.left - MARGIN.right)))
      .call(g => g.select(".domain").remove());

    SERIES.forEach(s => {
      svg.append("path")
        .datum(visible)
        .attr("class", `sphinx-history-line ${s.cls}`)
        .attr("d", line().x(p => x(p.date)).y(p => y(p[s.key])));
    });

    const focus = svg.append("g").attr("class", "sphinx-history-focus").style("display", "none");
    const rule = focus.append("line").attr("y1", MARGIN.top).attr("y2", HEIGHT - MARGIN.bottom);
    const dots = SERIES.map(s => focus.append("circle").attr("r", 4).attr("class", s.cls));

    function move(event) {
      const [mx] = pointer(event, svg.node());
      const p = visible[byDate(visible, x.invert(mx))];
      focus.style("display", null);
      rule.attr("x1", x(p.date)).attr("x2", x(p.date));
      dots.forEach((dot, i) => dot.attr("cx", x(p.date)).attr("cy", y(p[SERIES[i].key])));
      show(p);
    }

    function leave() {
      focus.style("display", "none");
      show(last);
    }

    svg.append("rect")
      .attr("class", "sphinx-history-overlay")
      .attr("x", MARGIN.left)
      .attr("y", MARGIN.top)
      .attr("width", width - MARGIN.left - MARGIN.right)
      .attr("height", HEIGHT - MARGIN.top - MARGIN.bottom)
      .on("pointermove pointerdown", move)
      .on("pointerleave", leave);
  }

  buttons.forEach(button => button.addEventListener("click", () => {
    years = +button.dataset.years;
    buttons.forEach(b => b.setAttribute("aria-pressed", String(b === button)));
    draw();
  }));

  let lastWidth = chart.clientWidth;
  window.addEventListener("resize", () => {
    if (chart.clientWidth === lastWidth) return;
    lastWidth = chart.clientWidth;
    draw();
  });

  show(last);
  draw();
}
