import * as d3 from 'd3';
import moment from 'moment-timezone';
import { getJSON } from './modules/utils/http.js';

var SunCalc = require('suncalc');
var tzlookup = require("tz-lookup");


const days = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
const precipitation = ["rain", "sleet", "snow", "thunderstorms"];

const template_crag_boilerplate = require("./templates/crag_boilerplate.hbs");
const template_weather_observations = require("./templates/weather-observations.hbs");
const template_weather_forecasts = require("./templates/weather-forecasts.hbs");
const template_weather_hourly = require("./templates/weather-hourly.hbs");

const weather_section = document.getElementById("weather");

let crags = [];
let storage_keys = Object.keys(localStorage).filter(word => word.startsWith("crag-"));

const stateSel = document.getElementById("stateSel");
const citySel = document.getElementById("citySel");

/**
 * Get list of active crags
 * @param {String} location
 */
function getCrags(location) {
  crags = [];
  document.querySelectorAll('#menu .menu-item').forEach(el => el.remove());
  while (weather_section.firstChild) {
    weather_section.removeChild(weather_section.firstChild);
  }
  for(let key in localStorage) {
    localStorage.removeItem(key);
  }

  localStorage.setItem('region-selector', location);
  for (let c in crags_config) {
    crags_config[c].active = true;
    localStorage.setItem("crag-"+slugify(crags_config[c].name), JSON.stringify(crags_config[c]));
    crags.push(crags_config[c]);
  }
  storage_keys = Object.keys(localStorage).filter(word => word.startsWith("crag-"));
  populate(crags);
}

function getIssues() {
  getJSON('https://api.github.com/repos/jdillard/personal-site/issues?labels=crags&state=open')
    .then(function (data) {
      for (let c in data) {
        let temp_html = '<div class="tw-my-2"><a class="tw-no-underline tw-relative tw-text-black/70 hover:tw-text-light-red focus-visible:tw-text-light-red" href="'+data[c].html_url+'">'+data[c].title+'</a></div>';
        document.getElementById("issues").insertAdjacentHTML("beforeend", temp_html);
      }
    })
    .catch(function (error) {
      console.log(error);
  });
}


/**
 * Populates forecast and observations for each crag in array
 * @param {Array}   crags
 * @param {Boolean} menu
 * @param {String}  element
 * @param {String}  adjacent
 */
function populate(crags, menu = true, element = 'weather', adjacent = 'beforeend') {
  let temp_html = '';
  for (let c in crags) {
    crags[c].number = (crags[c].number) ? crags[c].number : c;
    crags[c].slug = slugify(crags[c].name);

    // populate top menu
    //TODO only run on page load?
    if(menu && document.getElementById("menu")) {
      let status_class = (crags[c].active) ? 'tw-border-green' : 'tw-border-mid-gray';
      temp_html = '<div id="menu-item-'+crags[c].number+'" class="menu-item tw-text-xs tw-border tw-border-solid tw-border-light-gray hover:tw-bg-near-white tw-my-1 tw-max-w-64 tw-mx-auto tw-cursor-pointer"><div id="crag-status-'+crags[c].number+'" data-crag="'+crags[c].number+'" data-slug="'+crags[c].slug+'" data-active="'+crags[c].active+'" class="crag-status tw-float-left tw-w-full tw-px-2 tw-py-1 tw-border-0 tw-border-l-4 tw-border-solid '+status_class+'">'+crags[c].name+'</div><span class="crag-delete tw-float-right tw-text-light-red -tw-mr-4 tw-py-1 tw-cursor-pointer" data-name="' + crags[c].name + '" data-crag="' + crags[c].number + '">&#215</span><div class="tw-flow-root"></div></div>';
      document.getElementById("menu").insertAdjacentHTML("beforeend", temp_html);
    }

    if(crags[c].active) {
      document.getElementById(element).insertAdjacentHTML(adjacent, template_crag_boilerplate(crags[c]));

      getJSON('https://api.weather.gov/stations/' + crags[c].station + '/observations')
        .then(function (data) {
          populateObservations(crags[c], data.features);
        })
        .catch(function (error) {
          console.log(error);
        });

      if (eval('weekly_'+crags[c].office.replace(/\//g, '_').replace(/,/g, '_'))) {
        populateForecasts(crags[c], eval('weekly_'+crags[c].office.replace(/\//g, '_').replace(/,/g, '_')));
      } else {
        console.warn('Daily forecast not available for ' + crags[c].office);
        document.getElementById("forecast-"+crags[c].number).innerHTML = '<div class="tw-border tw-border-solid tw-border-light-gray tw-px-4 tw-py-8 tw-text-center tw-text-gray tw-text-base">Daily forecast not available at this time.</div>';
      }

    }
  }

  if(menu) {
    //temp_html = '<div class="tw-text-xs tw-border tw-border-solid tw-border-light-gray tw-px-2 tw-py-1 tw-my-1 tw-max-w-64 tw-mx-auto tw-text-light-silver">Add A Crag <span class="crag-add tw-float-right tw-text-green -tw-mr-8 tw-cursor-pointer">&#43;</span></div>';
    //document.getElementById("menu").insertAdjacentHTML("beforeend", temp_html);
  }
}

function slugify(text) {
  return text.toString().toLowerCase().trim()
    .replace(/&/g, '-and-')      // Replace & with 'and'
    .replace(/[\s\W-]+/g, '-')   // Replace spaces, non-word characters and dashes with a single dash (-)
    .replace(/-$/, '');          // Remove last floating dash if exists
}

// TODO make DRY, this is pulled from index.js
function timeSince(date, recentDate = new Date()) {
  if (isNaN(date) || isNaN(recentDate)) return "unknown time";
  var seconds = Math.floor((recentDate - date) / 1000);
  var interval = Math.floor(seconds / 31536000);

  if (interval > 1) {
    return interval + " years";
  }
  interval = Math.floor(seconds / 2592000);
  if (interval > 1) {
    return interval + " months";
  }
  interval = Math.floor(seconds / 86400);
  if (interval > 1) {
    return interval + " days";
  }
  interval = Math.floor(seconds / 3600);
  if (interval > 1) {
    return interval + " hours";
  }
  interval = Math.floor(seconds / 60);
  if (interval > 1) {
    return interval + " minutes";
  }
  return Math.floor(seconds) + " seconds";
}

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
  forecasts.updated = moment(updated).format('MM/DD hh:mm a');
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
          start_date = moment(a.startTime).format('MMM DD, YYYY');
          a.name = moment(a.startTime).format('dddd');
          a.date = moment(a.startTime).format('YYYY-MM-DD');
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
            end_date = moment(b.endTime).format('MMM DD, YYYY');
            b.date = moment(b.startTime).format('YYYY-MM-DD');
            b.name = moment(b.startTime).format('dddd');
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
          start_date = (start_date) ? start_date : moment(b.startTime).format('MMM DD, YYYY');
          end_date = moment(a[a.length-1].endTime).format('MMM DD, YYYY');
          a[a.length-1].date = moment(a[a.length-1].startTime).format('YYYY-MM-DD');
          a[a.length-1].name = moment(a[a.length-1].startTime).format('dddd');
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
      day.innerHTML = moment(day.dataset.date).format('MMM DD');
    });
    day.addEventListener("mouseleave", () => {
      day.innerHTML = moment(day.dataset.date).format('dddd');
    });
  });

  //TODO show error in UI
  if (eval('hourly_'+crag.office.replace(/\//g, '_').replace(/,/g, '_'))) {
    populateHourlyForecasts(crag.number, forecasts.periods[0].startTime, eval('hourly_'+crag.office.replace(/\//g, '_').replace(/,/g, '_')));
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
function populateHourlyForecasts(crag_index, week_start_time, data) {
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
  const sunrise = moment(times.sunrise).tz(tzlookup(lat, long)).format('k');
  const sunset = moment(times.sunset).tz(tzlookup(lat, long)).format('k');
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
        a.hour = moment(a.startTime).format('HH');
        a.isDaytime = (+a.hour < sunrise || +a.hour > sunset) ? false : true;
        svgTime = (a.isDaytime) ? 'day' : 'night';
        a.svg = iconToSVG(svgTime, left_icons[1].split(",")[0]);
        a.border_class = (new RegExp(precipitation.join("|")).test(a.svg)) ? 'tw-border-yellow' : 'tw-border-green';
        if(moment(a.startTime).isSameOrAfter(moment(week_start_time), 'day') && moment(a.startTime).isBefore(moment(week_start_time).add(1, 'week'), 'day')) {
          arr[days.indexOf(moment(a.startTime).format('dddd').toLowerCase())].push(a);
        }
        delete b.number;
        delete b.detailedForecast;
        delete b.name;
        delete b.endTime;
        delete b.temperatureTrend;
        b.hour = moment(b.startTime).format('HH');
        b.isDaytime = (+b.hour < sunrise || +b.hour > sunset) ? false : true;
        svgTime = (b.isDaytime) ? 'day' : 'night';
        b.svg = iconToSVG(svgTime, right_icons[1].split(",")[0]);
        b.border_class = (new RegExp(precipitation.join("|")).test(b.svg)) ? 'tw-border-yellow' : 'tw-border-green';
        if(moment(b.startTime).isSameOrAfter(moment(week_start_time), 'day') && moment(b.startTime).isBefore(moment(week_start_time).add(1, 'week'), 'day')) {
          arr[days.indexOf(moment(b.startTime).format('dddd').toLowerCase())].push(b);
        }
        return arr;
      } else {
        delete b.number;
        delete b.detailedForecast;
        delete b.name;
        delete b.endTime;
        delete b.temperatureTrend;
        b.hour = moment(b.startTime).format('HH');
        b.isDaytime = (+b.hour < sunrise || +b.hour > sunset) ? false : true;
        svgTime = (b.isDaytime) ? 'day' : 'night';
        b.svg = iconToSVG(svgTime, right_icons[1].split(",")[0]);
        b.border_class = (new RegExp(precipitation.join("|")).test(b.svg)) ? 'tw-border-yellow' : 'tw-border-green';
        if(moment(b.startTime).isSameOrAfter(moment(week_start_time), 'day') && moment(b.startTime).isBefore(moment(week_start_time).add(1, 'week'), 'day')) {
          a[days.indexOf(moment(b.startTime).format('dddd').toLowerCase())].push(b);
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
        for (let i=first_hour-1; i > 0; i--) {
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

  const crag = JSON.parse(localStorage.getItem(storage_keys[crag_index]));
  crag.hourly = hourly.days;
  localStorage.setItem(storage_keys[crag_index], JSON.stringify(crag));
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
  observations.sunrise = moment(times.sunrise).tz(tzlookup(crag.coordinates[1], crag.coordinates[0])).format('h:mma');
  observations.sunset = moment(times.sunset).tz(tzlookup(crag.coordinates[1], crag.coordinates[0])).format('h:mma');

  const recent = data.filter(
    period => moment(period.properties.timestamp).isSameOrAfter(moment(data[0].properties.timestamp).subtract(2, "days"))
  );

  // Stations file a routine report once an hour plus specials in between, and each one's
  // precipitationLastHour is a running total since the previous routine report. Bucket reports
  // into the hour ending at the routine report (most common minute) and keep the max per bucket.
  const minuteCounts = {};
  recent.forEach(i => {
    const m = moment(i.properties.timestamp).utc().minute();
    minuteCounts[m] = (minuteCounts[m] || 0) + 1;
  });
  const routineMinute = +Object.keys(minuteCounts).reduce((a, b) => minuteCounts[a] >= minuteCounts[b] ? a : b, 0);

  const buckets = new Map();
  recent.forEach(i => {
    const t = moment(i.properties.timestamp).utc();
    const end = t.clone().minute(routineMinute).second(0).millisecond(0);
    if (end.isBefore(t)) end.add(1, 'hour');
    const key = end.valueOf();
    const inches = precipToInches(i.properties.precipitationLastHour);
    buckets.set(key, Math.max(buckets.get(key) || 0, inches));
  });

  const precips = [...buckets.entries()]
    .sort((a, b) => b[0] - a[0])
    .map(([key, precip]) => ({
      'precip': precip,
      'date': moment(key).format('YYYY-MM-DD HH:mm')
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
  document.getElementById("precip-period-"+crag.number).innerHTML = "last " + timeSince(new Date(moment(precips[precips.length-1].date)),new Date(moment(precips[0].date)));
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
  if ((storage_keys.length == 0) || (weather_section.dataset.crag != localStorage.getItem('region-selector'))) {
    getCrags(weather_section.dataset.crag);
  } else {
    for (let i=0; i < storage_keys.length; i++) {
      crags.push(JSON.parse(localStorage[storage_keys[i]]));
    }
    populate(crags);
  }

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

  document.getElementById("clear-cache").addEventListener("click", function(event){
    localStorage.clear();
    getCrags('austin-tx');
    event.preventDefault();
  });
}

// load the hourly forecast for a particular day
// (one listener on #weather, so crags re-added later get it too)
weather_section?.addEventListener("click", function(event) {
  const dayEl = event.target.closest('.forecast-day');
  if (!dayEl) return;
  const crag_index = dayEl.dataset.crag;
  const day_index = dayEl.dataset.day;
  const date = moment(dayEl.dataset.date).format('dddd').toLowerCase();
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

  const crag = JSON.parse(localStorage.getItem([storage_keys[crag_index]]));
  hourly_forecast.innerHTML = template_weather_hourly(crag.hourly[days.indexOf(date)]);
});


// delete crag from localStorage and from weather section
document.getElementById("menu")?.addEventListener("click", function(event) {
  const target = event.target.closest('.crag-delete');
  if (!target) return;
  const crag_index = target.dataset.crag;
  const crag_name = target.dataset.name;
  const remove = window.confirm("Are you sure you want to remove " + crag_name + "?");

  if(remove) {
    document.getElementById("menu-item-"+crag_index).remove();
    document.getElementById("crag-"+crag_index).remove();
    document.getElementById("hr-"+crag_index).remove();
    localStorage.removeItem("crag-"+slugify(crag_name));
  }
});

// change active status
document.getElementById("menu")?.addEventListener("click", function(event) {
  const target = event.target.closest('.crag-status');
  if (!target) return;
  const crag_index = target.dataset.crag;
  const crag_active = target.dataset.active;
  const crag_slug = target.dataset.slug;
  const crag = JSON.parse(localStorage.getItem("crag-"+crag_slug));
  crag.number = +crag_index;
  const crags = [];

  if(crag_active === "true") {
    document.getElementById("crag-status-"+crag_index).dataset.active = false;
    document.getElementById("crag-status-"+crag_index).classList.remove('tw-border-green');
    document.getElementById("crag-status-"+crag_index).classList.add('tw-border-mid-gray');
    document.getElementById("crag-"+crag_index).remove();
    document.getElementById("hr-"+crag_index).remove();
    crag.active = false;
    localStorage.setItem("crag-"+crag_slug, JSON.stringify(crag));
  } else {
    document.getElementById("crag-status-"+crag_index).dataset.active = true;
    document.getElementById("crag-status-"+crag_index).classList.remove('tw-border-mid-gray');
    document.getElementById("crag-status-"+crag_index).classList.add('tw-border-green');
    crag.active = true;
    localStorage.setItem("crag-"+crag_slug, JSON.stringify(crag));
    crags.push(crag);
    // add to weather section in the correct ordering
    if(+crag_index === 0) {
      populate(crags, false, "weather", 'afterbegin');
    } else if(+crag_index === localStorage.length-1) {
      populate(crags, false);
    } else {
      let active_crags = [];
      document.querySelectorAll(".crag-weather").forEach(el => {
        active_crags.push(+el.dataset.crag);
      });
      active_crags.push(crag.number);
      active_crags.sort((a, b) => a - b);
      populate(crags, false, "crag-"+(active_crags[active_crags.indexOf(crag.number)+1]), 'beforebegin');
    }
  }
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
