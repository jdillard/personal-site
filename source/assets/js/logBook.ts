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
function filterRoutes(selectedroutes: Tick[], selectedType = '', selectedStyles?: string[], selectedYears: string[] = []): void {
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
        let temp_html = html`<label class="brutal-check brutal-check-radio tw-mx-3 tw-my-1"><input type="radio" name="routeType" value="${type}" ${checked}>${type} (${routeTypes[type].length})</label>`;
        byId("route-types").insertAdjacentHTML("beforeend", String(temp_html));
        index++;
      }
    }
    // Generate checkboxes based on the different route styles
    const routeStyles = groupBy(selectedroutes.filter(route => route.hasOwnProperty("rating")), 'style', selectedType);
    byId("route-styles").innerHTML = "";
    if (!selectedStyles) {
      const styles = Object.keys(routeStyles).filter(style => style != '');
      const sends = styles.filter(style => !NOT_SENDS.includes(style));
      selectedStyles = sends.length ? sends : styles;
    }
    const styles = selectedStyles;
    for (let style in routeStyles) {
      if (routeStyles.hasOwnProperty(style) && style != '') {
        const checked = styles.includes(style) ? 'checked' : '';
        let temp_html = html`<label class="brutal-check tw-mx-3 tw-my-1"><input type="checkbox" name="routeStyles[]" value="${style}" ${checked}>${style} (${routeStyles[style].length})</label>`;
        byId("route-styles").insertAdjacentHTML("beforeend", String(temp_html));
        index++;
      }
    }
    // Generate checkboxes based on the different route years
    const routeYears = groupBy(selectedroutes.filter(route => route.hasOwnProperty("rating")), 'date', selectedType);
    byId("route-years").innerHTML = "";
    let empty = false;
    if(selectedYears.length === 0) { empty = true; }
    for (let year in routeYears) {
      if (routeYears.hasOwnProperty(year) && year != '') {
        let checked = '';
        if(empty) {
          selectedYears.push(year);
          checked = "checked";
        }
        if(selectedYears.includes(year)) { checked = "checked"; }
        let temp_html = html`<label class="brutal-check tw-mx-3 tw-my-1"><input type="checkbox" name="routeYears[]" value="${year}" ${checked}>${year} (${routeYears[year].length})</label>`;
        const position: InsertPosition = (year.includes(" and before")) ? "beforeend" : "afterbegin";
        byId("route-years").insertAdjacentHTML(position, String(temp_html));
        index++;
      }
    }

    if (!routeTypes[selectedType]) { return; }

    const formattedTicks: GraphRow[] = [];
    let routeRatings = groupBy(routeTypes[selectedType].filter(route => styles.includes(route.style) && isSelectedYear(route.date.substring(0, 4), selectedYears) && route.hasOwnProperty("rating")), 'rating');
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
    // every style gets the same color in every view; the legend and bars use only the styles on show
    const allStyles = Object.keys(groupBy(selectedroutes, 'style')).filter(function(e){return e;});
    const shownStyles = allStyles.filter(style => formattedTicks.some(row => style in row));
    createGraph({ticks: formattedTicks, keys: shownStyles, colorKeys: allStyles});
    const logbook = byId("logbook");
    // hardest grade first; newest tick first within a grade
    const hardestFirst = Object.fromEntries(Object.entries(routeRatings)
      .sort(([a], [b]) => ratingOrder.indexOf(b) - ratingOrder.indexOf(a)));
    logbook.innerHTML = String(template_logbook(hardestFirst));
}

function isSelectedYear(year: string, selectedYears: string[]): boolean {
  if(selectedYears.includes(year)) {
    return true;
  } else {
    if(selectedYears[selectedYears.length-1].includes("before")) {
      if(parseInt(selectedYears[selectedYears.length-1].substring(0, 4)) >= parseInt(year)) {
        return true;
      } else {
        return false;
      }
    } else {
      return false;
    }
  }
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
const groupBy = function(xs: Tick[], key: 'type' | 'style' | 'date' | 'rating', firstType = ''): Record<string, Tick[]> {
  return xs.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).reduce(function(rv: Record<string, Tick[]>, x) {
    if(key === "type") {
      routeTypesOf(x).forEach(function (type) {
        (rv[type] = rv[type] || []).push(x);
      });
    } else if(key === "style") {
      if(!firstType || routeTypesOf(x).includes(firstType)) {
        (rv[x[key]] = rv[x[key]] || []).push(x);
      }
    } else if(key == "date") {
      let year = x[key].substring(0, 4);
      if(Object.keys(rv).length > 2) {
        if(Object.keys(rv)[Object.keys(rv).length-1].includes("before")) {
          year = Object.keys(rv)[Object.keys(rv).length-1];
        } else if(Object.keys(rv)[0].includes(year)) {
          year = Object.keys(rv)[0];
        } else {
          year = x[key].substring(0, 4)+" and before";
        }
      }
      if(!firstType || routeTypesOf(x).includes(firstType)) {
        (rv[year.toString()] = rv[year.toString()] || []).push(x);
      }
    }
    else {
      (rv[x[key]] = rv[x[key]] || []).push(x);
    }
    return rv;
  }, {});
};

function createGraph(logData: { ticks: GraphRow[]; keys: string[]; colorKeys: string[] }): void {
  byId("log-chart").innerHTML = "";
  drawnWidth = byId("log-chart").clientWidth;

  // margin.middle is distance from center line to each y-axis
  var margin = {
    top: 20,
    right: 20,
    bottom: 50,
    left: 20,
    middle: 28
  };

  var width = byId("log-chart").clientWidth - margin.left - margin.right,
      height = 70 + 30 * logData.ticks.length - margin.top - margin.bottom;

  // the width of each side of the chart
  var regionWidth = width/2 - margin.middle;

  // these are the x-coordinates of the y-axes
  var pointA = regionWidth,
      pointB = width - regionWidth;

  // the legend wraps onto as many 70px-wide, 24px-tall rows as it needs
  var legendPerRow = Math.max(1, Math.floor((width + margin.left) / 70));
  var legendRows = Math.ceil(logData.keys.length / legendPerRow);

  var svg = d3.select("#log-chart")
    .attr('width', margin.left + width + margin.right)
    .attr('height', margin.top + height + margin.bottom + 24 * (legendRows - 1)),
    g = svg.append('g') // for the space within the margins
    .attr("transform", "translate(" + margin.left + "," + margin.top + ")");

  // NaN with no ticks, as before
  var maxValue = d3.max(logData.ticks, function(d) { return d.total; }) ?? NaN;

  // SET UP SCALES

  var xScale = d3.scaleLinear()
    .domain([0, maxValue])
    .range([0, regionWidth])
    .nice();

  var yScale = d3.scaleBand()
    .domain(logData.ticks.map(function(d) { return d.rating; }))
    .range([height,0]);

  var z = d3.scaleOrdinal<string, string>()
    .range(["#555555", "#FF6300", "#FF725C", "#FFB700", "#999999", "#9EEBCF", "#FF80CC", "#357EDD", "#A463F2", "#137752"]);

  z.domain(logData.colorKeys);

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

  // styles a rating has no ticks in stack as NaN, as d3's default accessor did
  const stack = d3.stack<GraphRow>().keys(logData.keys).value((d, key) => Number(d[key]));

  leftBarGroup.selectAll('.bar.left')
    .data(stack(logData.ticks))
    .enter().append("g")
      .attr("fill", function(d) { return z(d.key); })
    .selectAll("rect")
    .data(function(d) { return d; })
    .enter().append("rect")
      .attr("y", function(d) { return yScale(d.data.rating) ?? 0; })
      .attr("x", function(d) { return xScale(d[0]); })
      .attr("width", function(d) { return xScale(d[1]) - xScale(d[0]); })
      .attr("height", yScale.bandwidth());

  rightBarGroup.selectAll('.bar.left')
    .data(stack(logData.ticks))
    .enter().append("g")
      .attr("fill", function(d) { return z(d.key); })
    .selectAll("rect")
    .data(function(d) { return d; })
    .enter().append("rect")
      .attr("y", function(d) { return yScale(d.data.rating) ?? 0; })
      .attr("x", function(d) { return xScale(d[0]); })
      .attr("width", function(d) { return xScale(d[1]) - xScale(d[0]); })
      .attr("height", yScale.bandwidth());

  // DRAW LEGEND

  var legend = svg.append("g")
      .attr("font-family", "sans-serif")
      .attr("font-size", 10)
      .attr("text-anchor", "end")
    .selectAll("g")
    .data(logData.keys.slice().reverse())
    .enter().append("g")
    .attr("transform", function(d, i) { return "translate(" + (-(i % legendPerRow) * 70) + "," + (height + margin.bottom + 24 * Math.floor(i / legendPerRow)) + ")"; });

  legend.append("rect")
      .attr("x", width - 19)
      .attr("width", 19)
      .attr("height", 19)
      .attr("fill", z)
      .on("click", function(event: MouseEvent){
        console.log(event);
      });

  legend.append("text")
      .attr("x", width - 24)
      .attr("y", 9.5)
      .attr("dy", "0.32em")
      .text(function(d) { return d; });

  function translation(x: number, y: number): string {
    return 'translate(' + x + ',' + y + ')';
  }
}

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

function reDrawGraph(): void {
  const selectedType = checkedValues('routeType')[0] ?? '';
  filterRoutes(routes, selectedType, checkedValues('routeStyles[]'), checkedValues('routeYears[]'));
}

byId('route-types').addEventListener('change', function() {
  filterRoutes(routes, checkedValues('routeType')[0] ?? '');
});
byId('route-styles').addEventListener('change', reDrawGraph);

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
byId('route-years').addEventListener('change', reDrawGraph);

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
