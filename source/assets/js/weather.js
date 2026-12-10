import * as d3 from 'd3';
import { getJSON } from './modules/utils/http.ts';
import { parseDate, timeSince } from './modules/utils/time.ts';
import { html } from './modules/utils/html.ts';

import SunCalc from 'suncalc';
import tzlookup from 'tz-lookup';

// Everything shows in the crag's time zone (crag.timeZone, from tz-lookup), so the days,
// hourly columns and sunrise/sunset line up the same wherever the visitor is.
const formatters = new Map();
function formatter(timeZone, options) {
  const key = timeZone + JSON.stringify(options);
  if (!formatters.has(key)) formatters.set(key, new Intl.DateTimeFormat('en-US', { timeZone, ...options }));
  return formatters.get(key);
}
/** Named date parts ({year, month, day, hour, minute, weekday, ...}) of a time in a time zone */
function partsIn(value, timeZone, options = { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', weekday: 'long' }) {
  const parts = {};
  for (const { type, value: v } of formatter(timeZone, options).formatToParts(new Date(value))) parts[type] = v;
  return parts;
}
const pad = n => String(n).padStart(2, '0');
const weekday = (value, tz) => partsIn(value, tz).weekday;                    // Wednesday
const hour = (value, tz) => partsIn(value, tz).hour;                          // 07
const isoDay = (value, tz) => { const p = partsIn(value, tz); return `${p.year}-${p.month}-${p.day}`; };
const isoMinute = (value, tz) => { const p = partsIn(value, tz); return `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}`; };
const longDate = (value, tz) => formatter(tz, { month: 'short', day: '2-digit', year: 'numeric' }).format(new Date(value)); // Dec 09, 2026
/** 12/09 03:04 pm */
const updatedAt = (value, tz) => {
  const p = partsIn(value, tz), h = +p.hour;
  return `${p.month}/${p.day} ${pad(h % 12 || 12)}:${p.minute} ${h < 12 ? 'am' : 'pm'}`;
};
/** Time of day, like 7:21am */
const clock = (value, tz) => {
  const p = partsIn(value, tz, { hour: 'numeric', minute: '2-digit' });
  return `${p.hour}:${p.minute}${p.dayPeriod.toLowerCase()}`;
};
/** Whether a time falls on one of the seven days starting with weekStart's day */
const inWeek = (value, weekStart, tz) => {
  const start = isoDay(weekStart, tz);
  const end = new Date(start); end.setUTCDate(end.getUTCDate() + 7);
  const day = isoDay(value, tz);
  return day >= start && day < end.toISOString().slice(0, 10);
};
// data-date attributes hold the crag's calendar day ("2026-12-09"); new Date() reads that as
// UTC midnight, so format it in UTC to get the same day back.
const dayName = ymd => formatter('UTC', { weekday: 'long' }).format(new Date(ymd));               // Wednesday
const dayMonth = ymd => formatter('UTC', { month: 'short', day: '2-digit' }).format(new Date(ymd)); // Dec 09


const days = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
const precipitation = ["rain", "sleet", "snow", "thunderstorms"];

import template_crag_boilerplate from './templates/crag_boilerplate.ts';
import template_weather_observations from './templates/weather-observations.ts';
import template_weather_forecasts from './templates/weather-forecasts.ts';
import template_weather_hourly from './templates/weather-hourly.ts';

const weather_section = document.getElementById("weather");

// hourly forecasts per crag, keyed by crag number, for the day click handler
const hourlyByCrag = {};

const stateSel = document.getElementById("stateSel");
const citySel = document.getElementById("citySel");

function getIssues() {
  getJSON('https://api.github.com/repos/jdillard/personal-site/issues?labels=crags&state=open')
    .then(function (data) {
      const issues = html`${data.map(issue => html`<div class="tw-my-2"><a class="tw-no-underline tw-relative tw-text-black/70 hover:tw-text-light-red focus-visible:tw-text-light-red" href="${issue.html_url}">${issue.title}</a></div>`)}`;
      document.getElementById("issues").insertAdjacentHTML("beforeend", issues);
    })
    .catch(function (error) {
      console.log(error);
  });
}



/**
 * Adds a crag's empty layout, then fills in its observations and forecasts
 * @param {Object} crag  one entry of crags_config, plus number and slug
 */
function populate(crag) {
  weather_section.insertAdjacentHTML('beforeend', template_crag_boilerplate(crag));

  getJSON('https://api.weather.gov/stations/' + crag.station + '/observations')
    .then(data => populateObservations(crag, data.features))
    .catch(error => console.log(error));

  // the page defines forecast data as globals named after the NWS office, e.g. var weekly_BOU_53_62
  const weekly = window['weekly_' + officeKey(crag)];
  if (weekly) {
    populateForecasts(crag, weekly);
  } else {
    console.warn('Daily forecast not available for ' + crag.office);
    document.getElementById("forecast-"+crag.number).innerHTML = '<div class="tw-border tw-border-solid tw-border-light-gray tw-px-4 tw-py-8 tw-text-center tw-text-gray tw-text-base">Daily forecast not available at this time.</div>';
  }
}

/** Office part of the forecast globals' names: "BOU/53,62" -> "BOU_53_62" */
function officeKey(crag) {
  return crag.office.replace(/[/,]/g, '_');
}

function slugify(text) {
  return text.toString().toLowerCase().trim()
    .replace(/&/g, '-and-')      // Replace & with 'and'
    .replace(/[\s\W-]+/g, '-')   // Replace spaces, non-word characters and dashes with a single dash (-)
    .replace(/-$/, '');          // Remove last floating dash if exists
}

// TODO make DRY, this is pulled from index.js

// helper function for getDistanceFromLatLonInMi
function deg2rad(deg) {
  return deg * (Math.PI/180);
}

function getDistanceFromLatLonInMi(lat1,lon1,lat2,lon2) {
  const R = 6371; // Radius of the earth in km
  const dLat = deg2rad(lat2-lat1);
  const dLon = deg2rad(lon2-lon1);
  const a =
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  const d = R * c * 0.621371; // Distance in miles
  return d;
}

function getDirection(degree) {
  var directions = ['North', 'NW', 'West', 'SW', 'South', 'SE', 'East', 'NE'];
  return directions[Math.round(((degree %= 360) < 0 ? degree + 360 : degree) / 45) % 8];
}

function iconToSVG(time, icon) {
  switch(icon) {
    case "hot":
    case "cold":
    case "skc":
    case "wind_skc":
      return time + "_clear";
    case "fog":
    case "haze":
    case "smoke":
      return time + "_fog";
    case "few":
    case "wind_few":
    case "sct":
    case "wind_sct":
      return time + "_cloudy";
    case "bkn":
    case "wind_bkn":
    case "ovc":
    case "wind_ovc":
      return time + "_overcast";
    case "rain":
    case "rain_showers":
      return time + "_rain";
    case "rain_fzra":
    case "rain_snow":
    case "sleet":
      return time + "_sleet";
    case "tsra":
    case "tsra_hi":
    case "tsra_sct":
      return time + "_thunderstorms";
    case "snow":
    case "snow_fzra":
      return time + "_snow";
    default:
      console.log(time, icon);
      return time + "_na";
  }
}

function populateForecasts(crag, data = []) {
  let forecasts = [];
  let half_day = false;
  let clear_forecast = true;
  let start_date = '';
  let end_date = '';

  forecasts.name = crag.name;
  forecasts.crag_index = crag.number;
  const updated = data.updateTime || data.generatedAt || data.updated;
  forecasts.updated = updatedAt(updated, crag.timeZone);
  forecasts.periods = data.periods
    .reduce(function(a, b, i) {
      let day_icons = [];
      let night_icons = b.icon.substring(35,b.icon.length-12).split("/");
      if (i === 1) {
        day_icons = a.icon.substring(35,a.icon.length-12).split("/");
        let arr = [];
        // The first period is a half day
        if(days.indexOf(b.name.toLowerCase()) >= 0) {
          half_day = true;
          arr.push(b);
          return arr;
        } else {
          start_date = longDate(a.startTime, crag.timeZone);
          a.name = weekday(a.startTime, crag.timeZone);
          a.date = isoDay(a.startTime, crag.timeZone);
          a.night_temperature = b.temperature;
          a.night_shortForecast = b.shortForecast;
          a.icon_split = (day_icons.length-1 > 1) ? true: false;
          a.icon_left = iconToSVG(day_icons[0], day_icons[1].split(",")[0]);
          a.icon_left_text = (day_icons[1].split(",")[1]) ? day_icons[1].split(",")[1]+'%' : '';
          a.icon_right = (day_icons.length-1 > 1) ? iconToSVG(day_icons[0],day_icons[2].split(",")[0]) :  null;
          a.icon_right_text = (a.icon_right && day_icons[2].split(",")[1]) ? day_icons[2].split(",")[1]+'%' : '';
          a.night_icon_split = (night_icons.length-1 > 1) ? true: false;
          a.night_icon_left = iconToSVG(night_icons[0], night_icons[1].split(",")[0]);
          a.night_icon_left_text = (night_icons[1].split(",")[1]) ? night_icons[1].split(",")[1]+'%' : '';
          a.night_icon_right = (night_icons.length-1 > 1) ? iconToSVG(night_icons[0],night_icons[2].split(",")[0]) :  null;
          a.night_icon_right_text = (a.night_icon_right && night_icons[2].split(",")[1]) ? night_icons[2].split(",")[1]+'%' : '';
          a.icon_text = (a.night_icon_left_text || a.night_icon_right_text) ? a.icon_left_text + " &rarr; " + a.icon_right_text : '&nbsp;';
          a.night_icon_text = (a.night_icon_left_text || a.night_icon_right_text) ?  a.night_icon_left_text + " &rarr; " + a.night_icon_right_text : '&nbsp;';
          // two icons, but they are the same
          a.icon_split = (a.icon_left === a.icon_right) ? false : a.icon_split;
          a.night_icon_split = (a.night_icon_left === a.night_icon_right) ? false : a.night_icon_split;
          delete a.number;
          delete a.isDaytime;
          delete a.temperatureUnit;
          delete a.temperatureTrend;
          if(new RegExp(precipitation.join("|")).test(a.icon_left) || new RegExp(precipitation.join("|")).test(a.night_icon_left)) {
            clear_forecast = false;
          }
          arr.push(a);
          return arr;
        }
      } else {
        day_icons = a[a.length-1].icon.substring(35,a[a.length-1].icon.length-12).split("/");
        if((!half_day && i % 2 === 0) || (half_day && i % 2 != 0)) {
          if(half_day && i === data.periods.length-1) {
            end_date = longDate(b.endTime, crag.timeZone);
            b.date = isoDay(b.startTime, crag.timeZone);
            b.name = weekday(b.startTime, crag.timeZone);
            b.night_temperature = null;
            b.night_shortForecast = null;
            b.icon_split = (day_icons.length-1 > 1) ? true: false;
            b.icon_left = iconToSVG(day_icons[0], day_icons[1].split(",")[0]);
            b.icon_left_text = (day_icons[1].split(",")[1]) ? day_icons[1].split(",")[1]+'%' : '';
            b.icon_right = (day_icons.length-1 > 1) ? iconToSVG(day_icons[0],day_icons[2].split(",")[0]) :  null;
            b.icon_right_text = (b.icon_right && day_icons[2].split(",")[1]) ? day_icons[2].split(",")[1]+'%' : '';
            b.night_icon_split = (night_icons.length-1 > 1) ? true: false;
            b.night_icon_left = iconToSVG(night_icons[0], night_icons[1].split(",")[0]);
            b.night_icon_left_text = (night_icons[1].split(",")[1]) ? night_icons[1].split(",")[1]+'%' : '';
            b.night_icon_right = (night_icons.length-1 > 1) ? iconToSVG(night_icons[0],night_icons[2].split(",")[0]) :  null;
            b.night_icon_right_text = (b.night_icon_right && night_icons[2].split(",")[1]) ? night_icons[2].split(",")[1]+'%' : '';
            b.icon_text = (b.icon_left_text || b.icon_right_text) ? b.icon_left_text + " &rarr; " + b.icon_right_text : '&nbsp;';
            b.night_icon_text = (b.night_icon_left_text || b.night_icon_right_text) ? b.night_icon_left_text + " &rarr; " + b.night_icon_right_text : '&nbsp;';
            // two icons, but they are the same
            b.icon_split = (b.icon_left === b.icon_right) ? false : b.icon_split;
            b.night_icon_split = (b.night_icon_left === b.night_icon_right) ? false : b.night_icon_split;
            delete b.number;
            delete b.isDaytime;
            delete b.temperatureUnit;
            delete b.temperatureTrend;
            if(new RegExp(precipitation.join("|")).test(b.icon_left) || new RegExp(precipitation.join("|")).test(b.night_icon_left)) {
              clear_forecast = false;
            }
            a.push(b);
          } else {
            a.push(b);
          }
          return a;
        } else {
          start_date = (start_date) ? start_date : longDate(b.startTime, crag.timeZone);
          end_date = longDate(a[a.length-1].endTime, crag.timeZone);
          a[a.length-1].date = isoDay(a[a.length-1].startTime, crag.timeZone);
          a[a.length-1].name = weekday(a[a.length-1].startTime, crag.timeZone);
          a[a.length-1].night_temperature = b.temperature;
          a[a.length-1].night_shortForecast = b.shortForecast;
          a[a.length-1].icon_split = (day_icons.length-1 > 1) ? true: false;
          a[a.length-1].icon_left = iconToSVG(day_icons[0], day_icons[1].split(",")[0]);
          a[a.length-1].icon_left_text = (day_icons[1].split(",")[1]) ? day_icons[1].split(",")[1]+'%' : '';
          a[a.length-1].icon_right = (day_icons.length-1 > 1) ? iconToSVG(day_icons[0],day_icons[2].split(",")[0]) :  null;
          a[a.length-1].icon_right_text = (a.icon_right && day_icons[2].split(",")[1]) ? day_icons[2].split(",")[1]+'%' : '';
          a[a.length-1].night_icon_split = (night_icons.length-1 > 1) ? true: false;
          a[a.length-1].night_icon_left = iconToSVG(night_icons[0], night_icons[1].split(",")[0]);
          a[a.length-1].night_icon_left_text = (night_icons[1].split(",")[1]) ? night_icons[1].split(",")[1]+'%' : '';
          a[a.length-1].night_icon_right = (night_icons.length-1 > 1) ? iconToSVG(night_icons[0],night_icons[2].split(",")[0]) :  null;
          a[a.length-1].night_icon_right_text = (a[a.length-1].night_icon_right && night_icons[2].split(",")[1]) ? night_icons[2].split(",")[1]+'%' : '';
          a[a.length-1].icon_text = (a[a.length-1].icon_left_text || a[a.length-1].icon_right_text) ? a[a.length-1].icon_left_text+' &rarr; '+a[a.length-1].icon_right_text : '&nbsp;';
          a[a.length-1].night_icon_text = (a[a.length-1].night_icon_left_text || a[a.length-1].night_icon_right_text) ? a[a.length-1].night_icon_left_text+' &rarr; '+a[a.length-1].night_icon_right_text : '&nbsp;';
          // two icons, but they are the same
          a[a.length-1].icon_split = (a[a.length-1].icon_left === a[a.length-1].icon_right) ? false : a[a.length-1].icon_split;
          a[a.length-1].night_icon_split = (a[a.length-1].night_icon_left === a[a.length-1].night_icon_right) ? false : a[a.length-1].night_icon_split;
          delete a[a.length-1].number;
          delete a[a.length-1].isDaytime;
          delete a[a.length-1].temperatureUnit;
          delete a[a.length-1].temperatureTrend;
          if(new RegExp(precipitation.join("|")).test(a[a.length-1].icon_left) || new RegExp(precipitation.join("|")).test(a[a.length-1].night_icon_left)) {
            clear_forecast = false;
          }
          return a;
        }
      }
    });
  forecasts.border_class = (clear_forecast) ? 'tw-border-green' : 'tw-border-yellow';
  // Color the bottom border of each day name by whether that day or night has precipitation
  forecasts.periods.forEach(p => {
    const icons = [p.icon_left, p.icon_right, p.night_icon_left, p.night_icon_right].join(' ');
    p.day_border_class = new RegExp(precipitation.join("|")).test(icons) ? 'tw-border-b-yellow' : 'tw-border-b-green';
  });

  document.getElementById("last-forecast-"+crag.number).innerHTML = (updated) ? "updated " + timeSince(new Date(updated)) + " ago" : "";
  document.getElementById("forecast-start-"+crag.number).innerHTML = start_date;
  document.getElementById("forecast-end-"+crag.number).innerHTML = end_date;
  document.getElementById("forecast-"+crag.number).innerHTML = template_weather_forecasts(forecasts);

  document.querySelectorAll('#forecast-'+crag.number+' .forecast-day').forEach(day => {
    day.addEventListener("mouseenter", () => {
      day.innerHTML = dayMonth(day.dataset.date);
    });
    day.addEventListener("mouseleave", () => {
      day.innerHTML = dayName(day.dataset.date);
    });
  });

  //TODO show error in UI
  const hourly = window['hourly_' + officeKey(crag)];
  if (hourly) {
    populateHourlyForecasts(crag.number, crag.timeZone, forecasts.periods[0].startTime, hourly);
  } else {
    console.warn('Hourly forecast not available for ' + crag.office)
  }
}

/**
 * Populates hourly forecast information
 * @param {Number} crag_index
 * @param {Time}   week_start_time
 * @param {Object} data
 */
function populateHourlyForecasts(crag_index, timeZone, week_start_time, data) {
  let hourly = [];
  //TODO make pretty
  let arr = [];
      arr[0] = [];
      arr[1] = [];
      arr[2] = [];
      arr[3] = [];
      arr[4] = [];
      arr[5] = [];
      arr[6] = [];

  const lat = data.geometry.coordinates[0][0][1];
  const long = data.geometry.coordinates[0][0][0];
  let times = SunCalc.getTimes(new Date(), lat, long);
  const sunrise = +hour(times.sunrise, timeZone);
  const sunset = +hour(times.sunset, timeZone);
  let svgTime = '';

  hourly.days = data.properties.periods
    .reduce(function(a, b, i) {
      let left_icons = [];
      let right_icons = b.icon.substring(35,b.icon.length-11).split("/");
      if (i === 1) {
        left_icons = a.icon.substring(35,a.icon.length-11).split("/");
        delete a.number;
        delete a.detailedForecast;
        delete a.name;
        delete a.endTime;
        delete a.temperatureTrend;
        a.hour = hour(a.startTime, timeZone);
        a.isDaytime = (+a.hour < sunrise || +a.hour > sunset) ? false : true;
        svgTime = (a.isDaytime) ? 'day' : 'night';
        a.svg = iconToSVG(svgTime, left_icons[1].split(",")[0]);
        a.border_class = (new RegExp(precipitation.join("|")).test(a.svg)) ? 'tw-border-yellow' : 'tw-border-green';
        if(inWeek(a.startTime, week_start_time, timeZone)) {
          arr[days.indexOf(weekday(a.startTime, timeZone).toLowerCase())].push(a);
        }
        delete b.number;
        delete b.detailedForecast;
        delete b.name;
        delete b.endTime;
        delete b.temperatureTrend;
        b.hour = hour(b.startTime, timeZone);
        b.isDaytime = (+b.hour < sunrise || +b.hour > sunset) ? false : true;
        svgTime = (b.isDaytime) ? 'day' : 'night';
        b.svg = iconToSVG(svgTime, right_icons[1].split(",")[0]);
        b.border_class = (new RegExp(precipitation.join("|")).test(b.svg)) ? 'tw-border-yellow' : 'tw-border-green';
        if(inWeek(b.startTime, week_start_time, timeZone)) {
          arr[days.indexOf(weekday(b.startTime, timeZone).toLowerCase())].push(b);
        }
        return arr;
      } else {
        delete b.number;
        delete b.detailedForecast;
        delete b.name;
        delete b.endTime;
        delete b.temperatureTrend;
        b.hour = hour(b.startTime, timeZone);
        b.isDaytime = (+b.hour < sunrise || +b.hour > sunset) ? false : true;
        svgTime = (b.isDaytime) ? 'day' : 'night';
        b.svg = iconToSVG(svgTime, right_icons[1].split(",")[0]);
        b.border_class = (new RegExp(precipitation.join("|")).test(b.svg)) ? 'tw-border-yellow' : 'tw-border-green';
        if(inWeek(b.startTime, week_start_time, timeZone)) {
          a[days.indexOf(weekday(b.startTime, timeZone).toLowerCase())].push(b);
        }
        return a;
      }
    });

  // if less than 24, fill in the blanks with na.svg and delete the one that
  // don't matter
  for (const [i, value] of hourly.days.entries()) {
    if(value.length < 24) {
      value.sort(function(a, b) { return +a.hour - +b.hour; });
      const last_hour = +value[value.length-1].hour;
      const first_hour = +value[0].hour;
      if(first_hour > 0) {
        for (let i=first_hour-1; i >= 0; i--) {
          let isDaytime = (i < sunrise || i > sunset) ? false : true;
          let svg = (i < sunrise || i > sunset) ? 'night_na' : 'day_na';
          value.unshift({
            'hour': i.toString().padStart(2, 0),
            'svg': svg,
            'isDaytime': isDaytime,
            'shortForecast': 'Not Available',
            'temperature': null,
            'border_class': 'tw-border-light-gray'
          });
        }
      } else {
        for (let i=last_hour+1; i < 24; i++) {
          let isDaytime = (i < sunrise || i > sunset) ? false : true;
          let svg = (i < sunrise || i > sunset) ? 'night_na' : 'day_na';
          value.push({
            'hour': i.toString().padStart(2, 0),
            'svg': svg,
            'isDaytime': isDaytime,
            'shortForecast': 'Not Available',
            'temperature': null,
            'border_class': 'tw-border-light-gray'
          });
        }
      }
    }
  }

  hourlyByCrag[crag_index] = hourly.days;
}

function populateObservations(crag, data = []) {
  if (!data || !data.length) {
    console.warn('No observations available for ' + crag.station);
    document.getElementById("observation-"+crag.number).innerHTML = '<div class="tw-w-full tw-border tw-border-solid tw-border-light-gray tw-px-4 tw-py-8 tw-text-center tw-text-gray tw-text-base">Current and past observations not available at this time.</div>';
    return;
  }

  let observations = [];
  // Latest report can be missing fields (e.g. temperature), so use the most recent one that has a temperature
  const latest = data.find(d => d.properties.temperature?.value != null) || data[0];
  const props = latest.properties;

  observations.name = crag.name;
  observations.crag_index = crag.number;
  observations.distance = getDistanceFromLatLonInMi(crag.coordinates[1], crag.coordinates[0], latest.geometry.coordinates[1], latest.geometry.coordinates[0]).toFixed(2);
  observations.curr_timestamp = timeSince(new Date(props.timestamp));
  observations.curr_temp = (props.temperature?.value != null) ? (props.temperature.value*(9/5)+32).toFixed(0) : '--';
  observations.curr_heat_index = (props.heatIndex?.value && observations.curr_temp != (props.heatIndex.value*(9/5)+32).toFixed(0)) ? (props.heatIndex.value*(9/5)+32).toFixed(0) : null;
  observations.curr_wind = (props.windSpeed?.value) ? (props.windSpeed.value * 2.23694).toFixed(0) + "mph " + getDirection(props.windDirection?.value) : null;
  observations.curr_wind_chill = (props.windChill?.value) ? (props.windChill.value*(9/5)+32).toFixed(0) : null;
  observations.curr_humidity = (props.relativeHumidity?.value) ? props.relativeHumidity.value.toFixed(0) : null;

  let times = SunCalc.getTimes(new Date(), crag.coordinates[1], crag.coordinates[0]);
  observations.sunrise = clock(times.sunrise, crag.timeZone);
  observations.sunset = clock(times.sunset, crag.timeZone);

  const recent = data.filter(
    period => new Date(period.properties.timestamp) >= new Date(data[0].properties.timestamp) - 2 * 24 * 60 * 60 * 1000
  );

  // Stations file a routine report once an hour plus specials in between, and each one's
  // precipitationLastHour is a running total since the previous routine report. Bucket reports
  // into the hour ending at the routine report (most common minute) and keep the max per bucket.
  const minuteCounts = {};
  recent.forEach(i => {
    const m = new Date(i.properties.timestamp).getUTCMinutes();
    minuteCounts[m] = (minuteCounts[m] || 0) + 1;
  });
  const routineMinute = +Object.keys(minuteCounts).reduce((a, b) => minuteCounts[a] >= minuteCounts[b] ? a : b, 0);

  const buckets = new Map();
  recent.forEach(i => {
    const t = new Date(i.properties.timestamp);
    const end = new Date(t);
    end.setUTCMinutes(routineMinute, 0, 0);
    if (end < t) end.setTime(end.getTime() + 60 * 60 * 1000);
    const key = end.getTime();
    const inches = precipToInches(i.properties.precipitationLastHour);
    buckets.set(key, Math.max(buckets.get(key) || 0, inches));
  });

  const precips = [...buckets.entries()]
    .sort((a, b) => b[0] - a[0])
    .map(([key, precip]) => ({
      'precip': precip,
      'date': isoMinute(key, crag.timeZone)
    }));
  const total_inches = precips.reduce((sum, p) => sum + p.precip, 0);

  // Airport (METAR) stations omit precipitation when it's dry, so no values there means no rain.
  // Other stations (RAWS, CWOP, etc.) never send it, so no values there means it isn't measured.
  const precipMeasured = data.some(i => i.properties.rawMessage) ||
    recent.some(i => i.properties.precipitationLastHour?.value != null);

  if (!precipMeasured) {
    observations.border_class = 'tw-border-mid-gray';
    document.getElementById("overview-"+crag.number).classList.add(observations.border_class);
    document.getElementById("precip-total-"+crag.number).innerHTML = "n/a";
    document.getElementById("precip-period-"+crag.number).innerHTML = "not measured";
    document.getElementById("observation-"+crag.number).insertAdjacentHTML("afterbegin", template_weather_observations(observations));
    d3.select("#precip-"+crag.number).append("text")
      .attr("x", "50%").attr("y", "50%")
      .attr("text-anchor", "middle").attr("dominant-baseline", "middle")
      .attr("fill", "currentColor")
      .text("Precipitation not reported by this station");
    return;
  }

  if(data[0].properties.precipitationLastHour?.value > 0) {
    observations.border_class = 'tw-border-light-red';
  } else if(total_inches > 0) {
    observations.border_class = 'tw-border-yellow';
  } else {
    observations.border_class = 'tw-border-green';
  }

  document.getElementById("overview-"+crag.number).classList.add(observations.border_class);
  document.getElementById("precip-total-"+crag.number).innerHTML = (total_inches < 0.005 && total_inches > 0) ? "< 0.005 inches" : total_inches.toFixed(2) + " inches";
  document.getElementById("precip-period-"+crag.number).innerHTML = "last " + timeSince(parseDate(precips[precips.length-1].date.replace(' ', 'T')), parseDate(precips[0].date.replace(' ', 'T')));
  document.getElementById("observation-"+crag.number).insertAdjacentHTML("afterbegin", template_weather_observations(observations));
  graph_precip(crag.number, precips);
}

/**
 * Converts a weather.gov quantitative value to inches; missing values count as no precipitation
 * @param {Object} q {value, unitCode}
 */
function precipToInches(q) {
  if (!q || q.value == null) return 0;
  switch (q.unitCode) {
    case 'wmoUnit:m': return q.value * 39.3701;
    case 'wmoUnit:cm': return q.value / 2.54;
    default: return q.value / 25.4; // wmoUnit:mm
  }
}

function graph_precip(crag_index, data) {
  const svg = d3.select("#precip-"+crag_index);
  const margin = {top: 20, right: 15, bottom: 20, left: 15};
  const width = +svg.attr("width") - margin.left - margin.right;
  const height = +svg.attr("height") - margin.top - margin.bottom;
  let g = svg.append("g").attr("transform", "translate(" + margin.left + "," + margin.top + ")");

  const parseTime = d3.timeParse("%Y-%m-%d %H:%M");

  const x = d3.scaleTime()
    .rangeRound([0, width]);

  const y = d3.scaleLinear()
    .rangeRound([height, 0]);

  const line = d3.line()
    .x(function(d) { return x(d.date); })
    .y(function(d) { return y(d.precip); });

  data = data
    .map(i => {
      i.date = parseTime(i.date);
      return i;
    });

  x.domain(d3.extent(data, function(d) { return d.date; }));
  y.domain(d3.extent(data, function(d) { return d.precip; }));

  // Rolling 24 hour total, drawn faintly behind the hourly line on its own scale
  const day = 24 * 60 * 60 * 1000;
  const rolling = data.map(d => ({
    date: d.date,
    total: data.reduce((sum, p) => (p.date <= d.date && p.date > d.date - day) ? sum + p.precip : sum, 0)
  })).sort((a, b) => a.date - b.date);
  const yRolling = d3.scaleLinear()
    .domain([0, d3.max(rolling, d => d.total) || 1])
    .rangeRound([height, 0]);

  const rollingArea = d3.area()
    .curve(d3.curveMonotoneX)
    .x(d => x(d.date))
    .y0(height)
    .y1(d => yRolling(d.total));

  g.append("path")
    .datum(rolling)
    .attr("class", "rolling-24h")
    .attr("fill", "#555555")
    .attr("fill-opacity", 0.12)
    .attr("stroke", "none")
    .attr("d", rollingArea)
    .append("title")
    .text("Rolling 24 hour total");

  // Same area again, slightly darker, clipped to the most recent 24 hours
  const latest = d3.max(data, d => d.date);
  const clipId = "precip-last-24h-" + crag_index;
  g.append("clipPath")
    .attr("id", clipId)
    .append("rect")
    .attr("x", x(latest - day))
    .attr("y", 0)
    .attr("width", width - x(latest - day))
    .attr("height", height);

  g.append("path")
    .datum(rolling)
    .attr("class", "rolling-24h-recent")
    .attr("fill", "#555555")
    .attr("fill-opacity", 0.12)
    .attr("stroke", "none")
    .attr("clip-path", "url(#" + clipId + ")")
    .attr("d", rollingArea)
    .append("title")
    .text("Past 24 hours");

  g.append("g")
    .attr("class", "precip-axis")
    .attr("transform", "translate(0," + height + ")")
    .call(d3.axisBottom(x).ticks(5))
    .select(".domain")
    .remove();

  g.append("path")
    .datum(data)
    .attr("class", "line")
    .attr("fill", "none")
    .attr("stroke", "#555555")
    .attr("stroke-linejoin", "round")
    .attr("stroke-linecap", "round")
    .attr("stroke-width", 1.5)
    .attr("d", line);
}

/**
 * Shows or hides the colored precipitation borders under a crag's day names. They are hidden
 * while a day's hourly forecast is open so they aren't confused with the hourly borders.
 * @param {String}  crag_index
 * @param {Boolean} show
 */
function setDayBorders(crag_index, show) {
  document.querySelectorAll('#forecast-'+crag_index+' .forecast-day').forEach(el => {
    if (!el.dataset.border) return;
    el.classList.toggle(el.dataset.border, show);
  });
}

function normalizePage() {
  document.querySelectorAll('.hourly-forecast').forEach(el => {
    el.classList.remove('tw-flex');
    el.classList.add('tw-hidden');
  });
  document.querySelectorAll('.forecast-day').forEach(el => {
    el.dataset.active = false;
    el.classList.remove('tw-bg-light-gray');
    if (el.dataset.border) el.classList.add(el.dataset.border);
  });
  document.querySelectorAll('.daytime').forEach(el => {
    el.classList.remove('tw-bg-near-white');
    el.classList.add('tw-bg-white');
  });
  document.querySelectorAll('.nighttime').forEach(el => {
    el.classList.remove('tw-bg-gray');
    el.classList.add('tw-bg-mid-gray');
  });
}

if (document.body.contains(weather_section)) {
  // Earlier versions cached crags in localStorage; clear what they left behind
  Object.keys(localStorage)
    .filter(key => key.startsWith('crag-') || key === 'region-selector')
    .forEach(key => localStorage.removeItem(key));

  crags_config.forEach((crag, i) => populate({
    ...crag,
    number: i,
    slug: slugify(crag.name),
    timeZone: tzlookup(crag.coordinates[1], crag.coordinates[0])
  }));

  // picking a metro goes straight to its page; a state change lists its metros
  // under a "Select metro" placeholder and waits for a pick
  const goToMetro = (city, state) => {
    window.location.href = '/crags/' + slugify(city) + '-' + slugify(state) + '-weather.html';
  };

  stateSel.onchange = function () {
    citySel.length = 0;
    const placeholder = new Option("Select metro", "", true, true);
    placeholder.disabled = true;
    citySel.add(placeholder);
    states[this.value].split("|").forEach(city => citySel.add(new Option(city, city)));
    citySel.focus();
  }

  citySel.onchange = function () {
    if (this.value) goToMetro(this.value, stateSel.value);
  }
}

// load the hourly forecast for a particular day
weather_section?.addEventListener("click", function(event) {
  const dayEl = event.target.closest('.forecast-day');
  if (!dayEl) return;
  const crag_index = dayEl.dataset.crag;
  const day_index = dayEl.dataset.day;
  const date = dayName(dayEl.dataset.date).toLowerCase();
  const is_active = (dayEl.dataset.active == 'true');

  let hourly_forecast = (window.outerWidth > 480) ?
    document.getElementById('hourly-forecast-'+crag_index) :
    document.getElementById('hourly-forecast-'+crag_index+'-'+day_index);
  let daytime = document.getElementById(crag_index+'-daytime-'+day_index);
  let nighttime = document.getElementById(crag_index+'-nighttime-'+day_index);
  if(is_active) {
    hourly_forecast.classList.remove('tw-flex');
    hourly_forecast.classList.add('tw-hidden');
    dayEl.classList.remove('tw-bg-light-gray');
    dayEl.dataset.active = false;
    setDayBorders(crag_index, true);
    daytime.classList.add('tw-bg-white');
    daytime.classList.remove('tw-bg-near-white');
    nighttime.classList.add('tw-bg-mid-gray');
    nighttime.classList.remove('tw-bg-gray');
  } else {
    document.querySelectorAll('#forecast-'+crag_index+' .forecast-day').forEach(el => {
      el.dataset.active = false;
      el.classList.remove('tw-bg-light-gray');
    });
    dayEl.classList.add('tw-bg-light-gray');
    dayEl.dataset.active = true;
    setDayBorders(crag_index, false);
    hourly_forecast.classList.remove('tw-hidden');
    hourly_forecast.classList.add('tw-flex');
    document.querySelectorAll('#forecast-'+crag_index+' .daytime').forEach(el => {
      el.classList.remove('tw-bg-near-white');
      el.classList.add('tw-bg-white');
    });
    daytime.classList.remove('tw-bg-white');
    daytime.classList.add('tw-bg-near-white');
    document.querySelectorAll('#forecast-'+crag_index+' .nighttime').forEach(el => {
      el.classList.remove('tw-bg-gray');
      el.classList.add('tw-bg-mid-gray');
    });
    nighttime.classList.remove('tw-bg-mid-gray');
    nighttime.classList.add('tw-bg-gray');
  }

  hourly_forecast.innerHTML = template_weather_hourly(hourlyByCrag[crag_index][days.indexOf(date)]);
});


document.getElementById("settings-toggle")?.addEventListener("click", function() {
  const settings = document.getElementById("settings");
  if (settings.classList.contains('open')) {
    settings.classList.remove('open');
    this.textContent = this.textContent.replace("Hide", "Show");
    settings.style.display = "none";
  } else {
    settings.classList.add('open');
    this.textContent = this.textContent.replace("Show", "Hide");
    settings.style.display = "block";
  }
});

document.getElementById("issues-toggle")?.addEventListener("click", function() {
  const issues = document.getElementById("issues");
  if (issues.classList.contains('open')) {
    issues.classList.remove('open');
    this.textContent = 'Show Known Issues';
    issues.innerHTML = "";
  } else {
    issues.classList.add('open');
    this.textContent = 'Hide Known Issues';
    getIssues();
  }
});

// normalize all crags hourly settings on window resize
window.addEventListener("resize", normalizePage);
