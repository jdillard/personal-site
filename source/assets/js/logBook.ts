import * as d3 from 'd3';
import { getJSON, HttpError } from './modules/utils/http.ts';
import { byId } from './modules/utils/dom.ts';

import template_logbook, { type Tick } from './templates/logbook.ts';

/** One bar of the chart: a rating, its tick count per style, and the total. */
type GraphRow = { rating: string; total: number } & Record<string, number | string>;

// not called anywhere yet (the page has no form for it)
function getTicks(email: string): void {
  getJSON<{ name: string; routes: Tick[] }>('/.netlify/functions/get-mp-ticks', { params: { email } })
  .then(data => {
    byId("log-owner").innerHTML = data.name + "'s Ticks";
    localStorage.setItem('logbook-routes', JSON.stringify(data.routes));
    localStorage.setItem('logbook-status', String(Date.now()));
    filterRoutes(data.routes);
  })
  .catch(error => {
    // the function answers bad requests with a non-2xx status and {error: "..."}
    const message = error instanceof HttpError ? (error.body as { error?: string } | undefined)?.error : undefined;
    if (message) {
      alert(message)
    } else {
      console.log('Error', error);
    }
  });
}

function filterRoutes(selectedroutes: Tick[], selectedType = '', selectedStyles: string[] = [], selectedYears: string[] = []): void {
    const routeTypes = groupBy(selectedroutes.filter(route => route.hasOwnProperty("rating")), 'type');
    // Generate radio buttons based on the different route types
    let index = 0;
    byId("route-types").innerHTML = "";
    for (let type in routeTypes) {
      if (routeTypes.hasOwnProperty(type) && type != '' && type != 'TR') {
        let checked = '';
        if(selectedType === '' && index === 0) {
          checked = "checked";
          selectedType = type;
        }
        if(selectedType != '' && type === selectedType) { checked = "checked"; }
        let temp_html = `<input type="radio" id="${type}" name="routeType" value="${type}" ${checked}></input><label class="tw-leading-normal tw-ml-1 tw-mr-4" for="${type}"><strong>${type}</strong> <small>(${routeTypes[type].length})</small></label>`;
        byId("route-types").insertAdjacentHTML("beforeend", temp_html);
        index++;
      }
    }
    // Generate checkboxes based on the different route styles
    const routeStyles = groupBy(selectedroutes.filter(route => route.hasOwnProperty("rating")), 'style', selectedType);
    byId("route-styles").innerHTML = "";
    let empty = false;
    if(selectedStyles.length === 0) { empty = true; }
    for (let style in routeStyles) {
      if (routeStyles.hasOwnProperty(style) && style != '') {
        let checked = '';
        if(empty) {
          selectedStyles.push(style);
          checked = "checked";
        }
        if(selectedStyles.includes(style)) { checked = "checked"; }
        let temp_html = `<input type="checkbox" id="${style}" name="routeStyles[]" value="${style}" ${checked}></input><label class="tw-leading-normal tw-ml-1 tw-mr-4" for="${style}"><strong>${style}</strong> <small>(${routeStyles[style].length})</small></label>`;
        byId("route-styles").insertAdjacentHTML("beforeend", temp_html);
        index++;
      }
    }
    // Generate checkboxes based on the different route years
    const routeYears = groupBy(selectedroutes.filter(route => route.hasOwnProperty("rating")), 'date', selectedType);
    byId("route-years").innerHTML = "";
    empty = false;
    if(selectedYears.length === 0) { empty = true; }
    for (let year in routeYears) {
      if (routeYears.hasOwnProperty(year) && year != '') {
        let checked = '';
        if(empty) {
          selectedYears.push(year);
          checked = "checked";
        }
        if(selectedYears.includes(year)) { checked = "checked"; }
        let temp_html = `<input type="checkbox" id="${year}" name="routeYears[]" value="${year}" ${checked}></input><label class="tw-leading-normal tw-ml-1 tw-mr-4" for="${year}"><strong>${year}</strong> <small>(${routeYears[year].length})</small></label>`;
        const position: InsertPosition = (year.includes(" and before")) ? "beforeend" : "afterbegin";
        byId("route-years").insertAdjacentHTML(position, temp_html);
        index++;
      }
    }

    const formattedTicks: GraphRow[] = [];
    let routeRatings = groupBy(routeTypes[selectedType].filter(route => selectedStyles.includes(route.style) && isSelectedYear(route.date.substring(0, 4), selectedYears) && route.hasOwnProperty("rating")), 'rating');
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
    createGraph({ticks: formattedTicks, keys: Object.keys(groupBy(selectedroutes, 'style')).filter(function(e){return e;})});
    const logbook = byId("logbook");
    logbook.innerHTML = String(template_logbook(routeRatings));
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

// If a route has multiple types, it is added to all of its types
const groupBy = function(xs: Tick[], key: 'type' | 'style' | 'date' | 'rating', firstType = ''): Record<string, Tick[]> {
  return xs.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).reduce(function(rv: Record<string, Tick[]>, x) {
    if(key === "type") {
      const types = x.type.split(', ');
      types.forEach(function (type) {
        (rv[type] = rv[type] || []).push(x);
      });
    } else if(key === "style") {
      if(x.type.includes(firstType)) {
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
      if(x.type.includes(firstType)) {
        (rv[year.toString()] = rv[year.toString()] || []).push(x);
      }
    }
    else {
      (rv[x[key]] = rv[x[key]] || []).push(x);
    }
    return rv;
  }, {});
};

function createGraph(logData: { ticks: GraphRow[]; keys: string[] }): void {
  byId("log-chart").innerHTML = "";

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

  var svg = d3.select("#log-chart")
    .attr('width', margin.left + width + margin.right)
    .attr('height', margin.top + height + margin.bottom),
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
    .range(["#555555", "#FF6300", "#FF725C", "#FFB700", "#999999", "#9EEBCF", "#FF80CC"]);

  z.domain(logData.keys);

  // DRAW AXES

  var yAxisLeft = d3.axisRight(yScale)
    .tickSize(4)
    .tickPadding(margin.middle-4);

  var yAxisRight = d3.axisLeft(yScale)
    .tickSize(4)
    .tickFormat(() => '');

  var xAxisRight = d3.axisBottom(xScale)
    .ticks(maxValue,"d");

  // reverse the x-axis scale on the left side by reversing the range
  var xAxisLeft = d3.axisBottom(xScale.copy().range([pointA, 0]))
    .ticks(maxValue,"d");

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
    .attr("transform", function(d, i) { return "translate(" + (-i * 70) + "," + (height+margin.bottom) + ")"; });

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

const ratingOrder = ["V1", "V2", "V3", "V4", "V5", "V6", "V7", "5.6", "5.7", "5.8", "5.9", "5.10a", "5.10b", "5.10c", "5.10d", "5.11a", "5.11b", "5.11c", "5.11d", "5.12a", "5.12b", "5.12c", "5.12d", "5.13a", "5.13b", "5.13c", "5.13d", "5.14a", "5.14b", "5.14c", "5.14d"];

//TODO figure out how to use reDrawGraph
/** The routes saved by the last load. */
const savedRoutes = (): Tick[] => JSON.parse(localStorage.getItem("logbook-routes") ?? "[]");
const checkedValues = (name: string) =>
  [...document.querySelectorAll<HTMLInputElement>(`input[name='${name}']:checked`)].map(el => el.value);

byId('route-types').addEventListener('change', function() {
  const selectedType = document.querySelector<HTMLInputElement>("input[name='routeType']:checked")!.value;
  filterRoutes(savedRoutes(), selectedType);
});

function reDrawGraph(firstLoad = false): void {
  if(!firstLoad && localStorage.getItem("logbook-routes")) {
    const selectedType = checkedValues('routeType')[0] ?? '';
    filterRoutes(savedRoutes(), selectedType, checkedValues('routeStyles[]'), checkedValues('routeYears[]'));
  } else {
    getJSON<Tick[]>('/assets/json/ticks.json')
      .then(function (data) {
        localStorage.setItem('logbook-routes', JSON.stringify(data));
        filterRoutes(data);
      })
      .catch(function (error) {
        console.log(error);
      });
  }
}

reDrawGraph(true);

byId('route-styles').addEventListener('change', function() {
  reDrawGraph();
});

byId('route-years').addEventListener('change', function() {
  reDrawGraph();
});

// no #clear-cache button on the page yet
document.getElementById("clear-cache")?.addEventListener("click", function(){
  localStorage.clear();
  //TODO reload graph
});
