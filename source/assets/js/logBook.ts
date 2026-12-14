import * as d3 from 'd3';
import { getJSON } from './modules/utils/http.ts';
import { byId } from './modules/utils/dom.ts';
import { html } from './modules/utils/html.ts';
import { ratingOrder, ticksFromCsv } from './modules/ticks.ts';

import template_logbook, { type Tick } from './templates/logbook.ts';

/** One bar of the chart: a rating, its tick count per style, and the total. */
type GraphRow = { rating: string; total: number } & Record<string, number | string>;

/** Styles that aren't a send, left unchecked until the visitor checks them. */
const NOT_SENDS = ['Fell/Hung', 'Follow', 'TR', 'Attempt'];

/**
 * Draws the filters, chart and table. With no selectedStyles, the sends are checked (or every
 * style, if there are no sends); an empty list means the visitor unchecked them all.
 */
function filterRoutes(selectedroutes: Tick[], selectedType = '', selectedStyles?: string[], fromYear?: number): void {
    const routeTypes = groupBy(selectedroutes.filter(route => route.hasOwnProperty("rating")), 'type');
    // Generate radio buttons based on the different route types
    let index = 0;
    byId("route-types").innerHTML = "";
    for (let type in routeTypes) {
      if (routeTypes.hasOwnProperty(type)) {
        let checked = '';
        if(selectedType === '' && index === 0) {
          checked = "checked";
          selectedType = type;
        }
        if(selectedType != '' && type === selectedType) { checked = "checked"; }
        let temp_html = html`<label class="brutal-check brutal-check-radio"><input type="radio" name="routeType" value="${type}" ${checked}>${type} (${routeTypes[type].length})</label>`;
        byId("route-types").insertAdjacentHTML("beforeend", String(temp_html));
        index++;
      }
    }
    // the year slider sets the oldest year on show; it starts at the type's oldest tick
    const typeRoutes = routeTypes[selectedType] ?? [];
    const years = typeRoutes.map(route => yearOf(route)).filter(year => !isNaN(year));
    const since = drawYearSlider(years, fromYear);
    const sinceRoutes = typeRoutes.filter(route => !(yearOf(route) < since));
    byId('route-years-value').textContent = years.length ? `${since}–${Math.max(...years)} (${sinceRoutes.length})` : '';
    // the route styles are filtered by the legend under the chart
    const routeStyles = groupBy(sinceRoutes, 'style');
    if (!selectedStyles) {
      const styles = Object.keys(routeStyles).filter(style => style != '');
      const sends = styles.filter(style => !NOT_SENDS.includes(style));
      selectedStyles = sends.length ? sends : styles;
    }
    const styles = selectedStyles;
    if (!routeTypes[selectedType]) { byId('log-legend').innerHTML = ''; return; }

    const formattedTicks: GraphRow[] = [];
    let routeRatings = groupBy(sinceRoutes.filter(route => styles.includes(route.style)), 'rating');
    for(var key in routeRatings) {
      if(routeRatings.hasOwnProperty(key)) {
        const chartData: Record<string, number> = {};
        for(const route of routeRatings[key]) {
            if(route.style in chartData) {
              chartData[route.style] += 1;
            } else {
              chartData[route.style] = 1;
            }
        }
        formattedTicks.push({ ...chartData, rating: key, total: routeRatings[key].length } as GraphRow);
      }
    }
    formattedTicks.sort((a, b) => ratingOrder.indexOf(a.rating) - ratingOrder.indexOf(b.rating));
    // every style gets the same color in every view; the bars use only the styles on show
    const allStyles = Object.keys(groupBy(selectedroutes, 'style')).filter(function(e){return e;});
    const shownStyles = allStyles.filter(style => formattedTicks.some(row => style in row));
    const color = d3.scaleOrdinal<string, string>().domain(allStyles).range(PALETTE);
    // a row for every grade of this type, whatever the filters, so the chart keeps its height
    const ratings = [...new Set(typeRoutes.map(route => route.rating))]
      .sort((a, b) => ratingOrder.indexOf(a) - ratingOrder.indexOf(b));
    // and an x-axis up to the most ticks at any of them, so bars shrink as the filters take ticks away
    const maxTotal = Math.max(...Object.values(groupBy(typeRoutes.slice(), 'rating')).map(ticks => ticks.length));
    // the routes behind each bar segment, newest first, for its tooltip
    const routesAt: Record<string, Tick[]> = {};
    for (const [rating, ticks] of Object.entries(routeRatings)) {
      for (const tick of ticks) { (routesAt[`${rating}|${tick.style}`] ??= []).push(tick); }
    }
    // with nothing to chart, a message in place of the chart and table; the legend stays to turn styles back on
    const empty = formattedTicks.length === 0;
    byId('log-chart').classList.toggle('tw-hidden', empty);
    byId('log-empty').hidden = !empty;
    if (empty) { byId('log-chart').innerHTML = ''; } else { createGraph({ticks: formattedTicks, keys: shownStyles, color, ratings, maxTotal, routesAt}); }
    // the legend lists every style of this type, with its count; the ones filtered out are hollow
    drawLegend(allStyles.filter(style => style in routeStyles), routeStyles, styles, color);
    const logbook = byId("logbook");
    // hardest grade first; newest tick first within a grade
    const hardestFirst = Object.fromEntries(Object.entries(routeRatings)
      .sort(([a], [b]) => ratingOrder.indexOf(b) - ratingOrder.indexOf(a)));
    logbook.innerHTML = empty ? '' : String(template_logbook(hardestFirst));
}

const yearOf = (tick: Tick) => parseInt(tick.date.substring(0, 4));

/**
 * Sets the year slider's range to the given years and returns its year: fromYear, clamped to
 * that range, or the oldest year when there's none.
 */
function drawYearSlider(years: number[], fromYear?: number): number {
  const slider = byId<HTMLInputElement>('route-years');
  const min = years.length ? Math.min(...years) : 0;
  const max = years.length ? Math.max(...years) : 0;
  const year = fromYear === undefined ? min : Math.min(Math.max(fromYear, min), max);
  slider.min = String(min);
  slider.max = String(max);
  slider.value = String(year);
  slider.disabled = min === max;
  // the rail is filled from the handle to the newest year
  byId('route-years-range').style.setProperty('--lo', max > min ? `${(year - min) / (max - min) * 100}%` : '0%');
  return year;
}

/**
 * The types a route is filed under. TR on a route with another type ("Trad, TR") only means
 * it can also be top-roped, so it's filed under that type; a TR-only route gets a TR type,
 * and one with no type, Other.
 */
function routeTypesOf(tick: Tick): string[] {
  const types = tick.type.split(', ').filter(type => type !== '');
  const real = types.filter(type => type !== 'TR');
  return real.length ? real : types.length ? ['TR'] : ['Other'];
}

// If a route has multiple types, it is added to all of its types
const groupBy = function(xs: Tick[], key: 'type' | 'style' | 'rating', firstType = ''): Record<string, Tick[]> {
  return xs.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).reduce(function(rv: Record<string, Tick[]>, x) {
    if(key === "type") {
      routeTypesOf(x).forEach(function (type) {
        (rv[type] = rv[type] || []).push(x);
      });
    } else if(key === "style") {
      if(!firstType || routeTypesOf(x).includes(firstType)) {
        (rv[x[key]] = rv[x[key]] || []).push(x);
      }
    }
    else {
      (rv[x[key]] = rv[x[key]] || []).push(x);
    }
    return rv;
  }, {});
};

const PALETTE = ["#555555", "#FF6300", "#FF725C", "#FFB700", "#999999", "#9EEBCF", "#FF80CC", "#357EDD", "#A463F2", "#137752"];

/** The legend under the chart, which is also the style filter: one toggle per style. */
function drawLegend(styles: string[], ticksByStyle: Record<string, Tick[]>, selected: string[], color: (style: string) => string): void {
  byId('log-legend').innerHTML = String(html`${styles.map(style => html`<button type="button" class="log-legend-item" data-style="${style}" aria-pressed="${String(selected.includes(style))}"><span class="log-legend-swatch" style="color: ${color(style)}"></span>${style} (${ticksByStyle[style].length})</button>`)}`);
}

function createGraph(logData: { ticks: GraphRow[]; keys: string[]; color: (style: string) => string; ratings: string[]; maxTotal: number; routesAt: Record<string, Tick[]> }): void {
  hideTip();
  byId("log-chart").innerHTML = "";
  drawnWidth = byId("log-chart").clientWidth;

  // margin.middle is distance from center line to each y-axis
  var margin = {
    top: 20,
    right: 20,
    bottom: 30,
    left: 20,
    middle: 28
  };

  var width = byId("log-chart").clientWidth - margin.left - margin.right,
      height = 70 + 30 * logData.ratings.length - margin.top - margin.bottom;

  // the width of each side of the chart
  var regionWidth = width/2 - margin.middle;

  // these are the x-coordinates of the y-axes
  var pointA = regionWidth,
      pointB = width - regionWidth;

  var svg = d3.select("#log-chart")
    .attr('width', margin.left + width + margin.right)
    .attr('height', margin.top + height + margin.bottom),
    g = svg.append('g') // for the space within the margins
    .attr("transform", "translate(" + margin.left + "," + margin.top + ")");

  var maxValue = logData.maxTotal;

  // SET UP SCALES

  var xScale = d3.scaleLinear()
    .domain([0, maxValue])
    .range([0, regionWidth])
    .nice();

  var yScale = d3.scaleBand()
    .domain(logData.ratings)
    .range([height,0]);

  var z = logData.color;

  // DRAW AXES

  var yAxisLeft = d3.axisRight(yScale)
    .tickSize(4)
    .tickPadding(margin.middle-4);

  var yAxisRight = d3.axisLeft(yScale)
    .tickSize(4)
    .tickFormat(() => '');

  var xAxisRight = d3.axisBottom(xScale)
    .ticks(Math.min(maxValue, regionWidth / 25),"d");

  // reverse the x-axis scale on the left side by reversing the range
  var xAxisLeft = d3.axisBottom(xScale.copy().range([pointA, 0]))
    .ticks(Math.min(maxValue, regionWidth / 25),"d");

  g.append('g')
    .attr('class', 'axis y left')
    .attr('transform', translation(pointA, 0))
    .call(yAxisLeft)
    .selectAll('text')
    .style('text-anchor', 'middle');

  g.append('g')
    .attr('class', 'axis y right')
    .attr('transform', translation(pointB, 0))
    .call(yAxisRight);

  g.append('g')
    .attr('class', 'axis x left')
    .attr('transform', translation(0, height))
    .call(xAxisLeft);

  g.append('g')
    .attr('class', 'axis x right')
    .attr('transform', translation(pointB, height))
    .call(xAxisRight);

  // DRAW GROUPS FOR EACH SIDE OF CHART

  // scale(-1,1) is used to reverse the left side so the bars grow left instead of right
  var leftBarGroup = g.append('g')
    .attr('transform', translation(pointA, 0) + 'scale(-1,1)');
  var rightBarGroup = g.append('g')
    .attr('transform', translation(pointB, 0));

  const stack = d3.stack<GraphRow>().keys(logData.keys).value((d, key) => Number(d[key]) || 0);
  // one segment per style a grade has ticks in, keyed "rating|style" to find its routes
  const segments = stack(logData.ticks).flatMap(series => series
    .filter(point => series.key in point.data)
    .map(point => ({ point, style: series.key, id: `${point.data.rating}|${series.key}` })));

  for (const group of [leftBarGroup, rightBarGroup]) {
    group.selectAll('rect')
      .data(segments)
      .enter().append('rect')
        .attr('class', 'log-bar')
        .attr('data-id', d => d.id)
        .attr('fill', d => z(d.style))
        .attr('y', d => yScale(d.point.data.rating) ?? 0)
        .attr('x', d => xScale(d.point[0]))
        .attr('width', d => xScale(d.point[1]) - xScale(d.point[0]))
        .attr('height', yScale.bandwidth())
        .on('pointerenter pointermove', (event: PointerEvent, d) => showTip(event, d.id, logData.routesAt[d.id] ?? []))
        .on('pointerleave', (event: PointerEvent) => { if (event.pointerType !== 'touch') { hideTip(); } });
  }

  function translation(x: number, y: number): string {
    return 'translate(' + x + ',' + y + ')';
  }
}

/** Most route names a tooltip lists before "and N more". */
const TIP_ROUTES = 8;

/** Shows the tooltip for a bar segment by the pointer, and outlines the segment on both sides. */
function showTip(event: PointerEvent, id: string, ticks: Tick[]): void {
  const tip = byId('log-tip');
  const [rating, style] = id.split('|');
  if (tip.dataset.id !== id) {
    tip.dataset.id = id;
    const more = ticks.length - TIP_ROUTES;
    tip.innerHTML = String(html`<div class="log-tip-head">${rating} · ${style} (${ticks.length})</div>
<ul>${ticks.slice(0, TIP_ROUTES).map(tick => html`<li>${tick.route}</li>`)}</ul>
${more > 0 && html`<div class="log-tip-more">and ${more} more</div>`}`);
    document.querySelectorAll('.log-bar.is-hover').forEach(el => el.classList.remove('is-hover'));
    document.querySelectorAll(`.log-bar[data-id="${CSS.escape(id)}"]`).forEach(el => el.classList.add('is-hover'));
  }
  tip.hidden = false;
  // beside the pointer, flipped to its left near the right edge, inside the chart's section
  const box = byId('log-book').getBoundingClientRect();
  const x = event.clientX - box.left, y = event.clientY - box.top;
  const left = x + 14 + tip.offsetWidth > box.width ? x - 14 - tip.offsetWidth : x + 14;
  tip.style.left = `${Math.max(0, left)}px`;
  tip.style.top = `${y + 14}px`;
}

function hideTip(): void {
  const tip = byId('log-tip');
  tip.hidden = true;
  delete tip.dataset.id;
  document.querySelectorAll('.log-bar.is-hover').forEach(el => el.classList.remove('is-hover'));
}

// a tap shows a tooltip until the next tap off the bars
document.addEventListener('pointerdown', function(event) {
  if (!(event.target as Element).closest('.log-bar')) { hideTip(); }
});

const UPLOAD_KEY = 'logbook-upload';
const SAMPLE_OWNER = "Joe Dirtbag's Ticks";

/** The routes on show: the sample ticks, or the visitor's uploaded export. */
let routes: Tick[] = [];

const checkedValues = (name: string) =>
  [...document.querySelectorAll<HTMLInputElement>(`input[name='${name}']:checked`)].map(el => el.value);

function setStatus(message: string): void {
  byId('logbook-status').textContent = message;
}

function show(newRoutes: Tick[], uploaded: boolean): void {
  routes = newRoutes;
  byId('log-owner').textContent = uploaded ? 'Your Ticks' : SAMPLE_OWNER;
  filterRoutes(routes);
}

/** The styles toggled on in the legend. */
const selectedStyles = () =>
  [...document.querySelectorAll<HTMLElement>(".log-legend-item[aria-pressed='true']")].map(el => el.dataset.style ?? '');

function reDrawGraph(): void {
  const selectedType = checkedValues('routeType')[0] ?? '';
  filterRoutes(routes, selectedType, selectedStyles(), parseInt(byId<HTMLInputElement>('route-years').value));
}

byId('route-types').addEventListener('change', function() {
  filterRoutes(routes, checkedValues('routeType')[0] ?? '');
});
byId('log-legend').addEventListener('click', function(event) {
  const item = (event.target as Element).closest<HTMLElement>('.log-legend-item');
  if (!item) { return; }
  item.setAttribute('aria-pressed', String(item.getAttribute('aria-pressed') !== 'true'));
  reDrawGraph();
});

// the chart is drawn at the width it had then: redraw it when that changes (resize, rotation),
// but not when only the height does (a phone's address bar showing or hiding)
let drawnWidth = 0;
let resizeTimer: number | undefined;
window.addEventListener('resize', function() {
  window.clearTimeout(resizeTimer);
  resizeTimer = window.setTimeout(function() {
    if (routes.length && byId('log-chart').clientWidth !== drawnWidth) { reDrawGraph(); }
  }, 150);
});
byId('route-years').addEventListener('input', reDrawGraph);

byId<HTMLInputElement>('logbook-file').addEventListener('change', async function() {
  const file = this.files?.[0];
  this.value = '';
  if (!file) { return; }
  try {
    const ticks = ticksFromCsv(await file.text());
    if (!ticks.length) {
      setStatus('No rated rock or boulder ticks were found in that file.');
      return;
    }
    try {
      localStorage.setItem(UPLOAD_KEY, JSON.stringify(ticks));
    } catch {
      // too big to keep for the next visit; still show it now
    }
    setStatus('');
    show(ticks, true);
  } catch (error) {
    setStatus(error instanceof Error ? error.message : "Couldn't read that file.");
  }
});

// keys from the retired Mountain Project API version of this page
localStorage.removeItem('logbook-routes');
localStorage.removeItem('logbook-status');

const saved = localStorage.getItem(UPLOAD_KEY);
if (saved) {
  show(JSON.parse(saved) as Tick[], true);
} else {
  getJSON<Tick[]>('/assets/json/ticks.json')
    .then(data => show(data, false))
    .catch(error => console.log(error));
}
