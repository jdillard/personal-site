import * as d3 from 'd3';
import { getJSON } from './modules/utils/http.ts';
import { parseDate, timeSince } from './modules/utils/time.ts';
import { html } from './modules/utils/html.ts';

import SunCalc from 'suncalc';
import tzlookup from 'tz-lookup';
import { byId } from './modules/utils/dom.ts';
import type { DailyForecast, ForecastPeriod, HourlyForecast, Observation, Quantity } from './types/nws.ts';

/** A crag as the page lists it in crags_config (tools/crags/crags.rb). */
interface CragConfig {
  name: string;
  note: string;
  mountainProject: string;
  /** nearest NWS observation station, e.g. KATT */
  station: string;
  /** NWS forecast office and grid cell, e.g. "EWX/153,89" */
  office: string;
  /** [longitude, latitude] */
  coordinates: [number, number];
  /** the crag's own weather page (metro pages only) */
  page?: string;
}

/** A crag with its position on the page and its time zone. */
interface Crag extends CragConfig {
  number: number;
  slug: string;
  timeZone: string;
}

declare global {
  // set by inline scripts on the crag pages
  var crags_config: CragConfig[];
  /** state -> its metros, "|"-separated */
  var states: Record<string, string>;
}

/** The forecast globals the page defines per office, e.g. weekly_BOU_53_62 and hourly_BOU_53_62. */
const pageData = window as unknown as Record<string, DailyForecast & HourlyForecast | undefined>;

// Everything shows in the crag's time zone (crag.timeZone, from tz-lookup), so the days,
// hourly columns and sunrise/sunset line up the same wherever the visitor is.
const formatters = new Map<string, Intl.DateTimeFormat>();
function formatter(timeZone: string, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const key = timeZone + JSON.stringify(options);
  if (!formatters.has(key)) formatters.set(key, new Intl.DateTimeFormat('en-US', { timeZone, ...options }));
  return formatters.get(key)!;
}
type DateValue = string | number | Date;
/** Named date parts ({year, month, day, hour, minute, weekday, ...}) of a time in a time zone */
function partsIn(value: DateValue, timeZone: string, options: Intl.DateTimeFormatOptions = { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', weekday: 'long' }): Partial<Record<Intl.DateTimeFormatPartTypes, string>> {
  const parts: Partial<Record<Intl.DateTimeFormatPartTypes, string>> = {};
  for (const { type, value: v } of formatter(timeZone, options).formatToParts(new Date(value))) parts[type] = v;
  return parts;
}
const pad = (n: number) => String(n).padStart(2, '0');
const weekday = (value: DateValue, tz: string) => partsIn(value, tz).weekday!;                  // Wednesday
const hour = (value: DateValue, tz: string) => partsIn(value, tz).hour!;                        // 07
const isoDay = (value: DateValue, tz: string) => { const p = partsIn(value, tz); return `${p.year}-${p.month}-${p.day}`; };
const isoMinute = (value: DateValue, tz: string) => { const p = partsIn(value, tz); return `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}`; };
const longDate = (value: DateValue, tz: string) => formatter(tz, { month: 'short', day: '2-digit', year: 'numeric' }).format(new Date(value)); // Dec 09, 2026
/** 12/09 03:04 pm */
const updatedAt = (value: DateValue, tz: string) => {
  const p = partsIn(value, tz), h = Number(p.hour);
  return `${p.month}/${p.day} ${pad(h % 12 || 12)}:${p.minute} ${h < 12 ? 'am' : 'pm'}`;
};
/** Time of day, like 7:21am */
const clock = (value: DateValue, tz: string) => {
  const p = partsIn(value, tz, { hour: 'numeric', minute: '2-digit' });
  return `${p.hour}:${p.minute}${p.dayPeriod!.toLowerCase()}`;
};
/** Whether a time falls on one of the seven days starting with weekStart's day */
const inWeek = (value: DateValue, weekStart: DateValue, tz: string) => {
  const start = isoDay(weekStart, tz);
  const end = new Date(start); end.setUTCDate(end.getUTCDate() + 7);
  const day = isoDay(value, tz);
  return day >= start && day < end.toISOString().slice(0, 10);
};
// data-date attributes hold the crag's calendar day ("2026-12-09"); new Date() reads that as
// UTC midnight, so format it in UTC to get the same day back.
const dayName = (ymd: string) => formatter('UTC', { weekday: 'long' }).format(new Date(ymd));               // Wednesday
const dayMonth = (ymd: string) => formatter('UTC', { month: 'short', day: '2-digit' }).format(new Date(ymd)); // Dec 09


const days = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
const precipitation = ["rain", "sleet", "snow", "thunderstorms"];

import template_crag_boilerplate from './templates/crag_boilerplate.ts';
import template_weather_observations, { type Observations } from './templates/weather-observations.ts';
import template_weather_forecasts, { type ForecastDay } from './templates/weather-forecasts.ts';
import template_weather_hourly, { type HourlyCell } from './templates/weather-hourly.ts';
import template_weather_overview, { type GlanceDay } from './templates/weather-overview.ts';

const weather_section = document.getElementById("weather");

// hourly forecasts per crag, keyed by crag number, for the day click handler
const hourlyByCrag: Record<number, HourlyCell[][]> = {};

function getIssues(): void {
  getJSON<{ html_url: string; title: string }[]>('https://api.github.com/repos/jdillard/personal-site/issues', { params: { labels: 'crags', state: 'open' } })
    .then(function (data) {
      const issues = html`${data.map(issue => html`<div class="tw-my-2"><a class="tw-no-underline tw-relative tw-text-black/70 hover:tw-text-light-red focus-visible:tw-text-light-red" href="${issue.html_url}">${issue.title}</a></div>`)}`;
      byId("issues").insertAdjacentHTML("beforeend", String(issues));
    })
    .catch(function (error) {
      console.log(error);
  });
}



/**
 * Adds a crag's empty layout, then fills in its observations and forecasts
 */
function populate(crag: Crag): void {
  weather_section!.insertAdjacentHTML('beforeend', String(template_crag_boilerplate(crag)));

  getJSON<{ features: Observation[] }>('https://api.weather.gov/stations/' + crag.station + '/observations')
    .then(data => populateObservations(crag, data.features))
    .catch(error => console.log(error));

  // the page defines forecast data as globals named after the NWS office, e.g. var weekly_BOU_53_62
  const weekly = pageData['weekly_' + officeKey(crag)];
  if (weekly) {
    populateForecasts(crag, weekly);
  } else {
    console.warn('Daily forecast not available for ' + crag.office);
    byId("forecast-"+crag.number).innerHTML = '<div class="tw-border tw-border-solid tw-border-light-gray tw-px-4 tw-py-8 tw-text-center tw-text-gray tw-text-base">Daily forecast not available at this time.</div>';
  }
}

/**
 * The crag's forecast days for the metro overview. Like populateForecasts, a leading night is
 * dropped so each day is a daytime period plus the night after it.
 */
function glanceDays(crag: Crag, data: DailyForecast): GlanceDay[] {
  const periods = data.periods.slice(data.periods[0]?.isDaytime === false ? 1 : 0);
  const out: GlanceDay[] = [];
  for (let i = 0; i < periods.length; i += 2) {
    const day = periods[i], night = periods[i + 1] ?? null;
    const chance = Math.max(day.probabilityOfPrecipitation?.value ?? 0, night?.probabilityOfPrecipitation?.value ?? 0);
    out.push({
      date: isoDay(day.startTime, crag.timeZone),
      name: formatter(crag.timeZone, { weekday: 'short' }).format(new Date(day.startTime)),
      high: day.temperature,
      low: night ? night.temperature : null,
      chance,
      summary: night ? day.shortForecast + ', then ' + night.shortForecast.toLowerCase() : day.shortForecast,
    });
  }
  return out;
}

/** Metro pages: one compact row per crag, linking to its full page. */
function populateOverview(crags: Crag[]): void {
  weather_section!.innerHTML = String(template_weather_overview(crags.map(crag => {
    const weekly = pageData['weekly_' + officeKey(crag)];
    return { name: crag.name, page: crag.page, days: weekly ? glanceDays(crag, weekly) : null };
  })));
}

/** Office part of the forecast globals' names: "BOU/53,62" -> "BOU_53_62" */
function officeKey(crag: Crag): string {
  return crag.office.replace(/[/,]/g, '_');
}

function slugify(text: string): string {
  return text.toString().toLowerCase().trim()
    .replace(/&/g, '-and-')      // Replace & with 'and'
    .replace(/[\s\W-]+/g, '-')   // Replace spaces, non-word characters and dashes with a single dash (-)
    .replace(/-$/, '');          // Remove last floating dash if exists
}

// TODO make DRY, this is pulled from index.js

// helper function for getDistanceFromLatLonInMi
function deg2rad(deg: number): number {
  return deg * (Math.PI/180);
}

function getDistanceFromLatLonInMi(lat1: number, lon1: number, lat2: number, lon2: number): number {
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

function getDirection(degree: number): string {
  var directions = ['North', 'NW', 'West', 'SW', 'South', 'SE', 'East', 'NE'];
  return directions[Math.round(((degree %= 360) < 0 ? degree + 360 : degree) / 45) % 8];
}

function iconToSVG(time: string, icon: string): string {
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

const PRECIPITATION = new RegExp(precipitation.join("|"));

/** The icon parts of an NWS icon URL: [day|night, "rain,40", "snow,60"?]; `cut` trims the query string */
function iconParts(url: string, cut: number): string[] {
  return url.substring(35, url.length - cut).split("/");
}

/** One side (day or night) of a forecast day: its icon, or two icons with their chances of precipitation */
function iconSide(icons: string[]) {
  const split = icons.length - 1 > 1;
  const left = iconToSVG(icons[0], icons[1].split(",")[0]);
  const left_text = (icons[1].split(",")[1]) ? icons[1].split(",")[1] + '%' : '';
  const right = split ? iconToSVG(icons[0], icons[2].split(",")[0]) : null;
  const right_text = (right && icons[2].split(",")[1]) ? icons[2].split(",")[1] + '%' : '';
  return { split, left, left_text, right, right_text };
}

/**
 * Fills in a day's display fields from its own icon and the night that follows it (null for a
 * last day with no night, which shows as N/A).
 */
function describeDay(day: DayDraft, timeZone: string, night: ForecastPeriod | null): boolean {
  const d = iconSide(iconParts(day.icon, 12));
  day.date = isoDay(day.startTime, timeZone);
  day.name = weekday(day.startTime, timeZone);
  day.night_temperature = night ? night.temperature : null;
  day.night_shortForecast = night ? night.shortForecast : null;
  day.icon_left = d.left;
  day.icon_right = d.right;
  day.icon_text = (d.left_text || d.right_text) ? d.left_text + " &rarr; " + d.right_text : '&nbsp;';
  // two icons, but they are the same
  day.icon_split = (d.left === d.right) ? false : d.split;
  let dry = !PRECIPITATION.test(d.left);
  if (night) {
    const n = iconSide(iconParts(night.icon, 12));
    day.night_icon_left = n.left;
    day.night_icon_right = n.right;
    day.night_icon_text = (n.left_text || n.right_text) ? n.left_text + " &rarr; " + n.right_text : '&nbsp;';
    day.night_icon_split = (n.left === n.right) ? false : n.split;
    dry = dry && !PRECIPITATION.test(n.left);
  }
  // whether the day stays dry
  return dry;
}

/** A forecast period on its way to becoming a ForecastDay. */
type DayDraft = ForecastPeriod & Partial<ForecastDay> & { night_shortForecast?: string | null };

/**
 * Pairs the 12-hour periods into days (day, then its night). When the forecast starts at night
 * (a "half day"), that first night is dropped and the last period is a day without a night.
 */
function populateForecasts(crag: Crag, data: DailyForecast): void {
  let half_day = false;
  let clear_forecast = true;
  let start_date = '';
  let end_date = '';

  const updated = data.updateTime || data.generatedAt || data.updated;
  const periods = data.periods;
  const days_: DayDraft[] = [];

  if (days.indexOf(periods[1].name.toLowerCase()) >= 0) {
    half_day = true;
    days_.push({ ...periods[1] });
  } else {
    const first: DayDraft = { ...periods[0] };
    start_date = longDate(first.startTime, crag.timeZone);
    clear_forecast = describeDay(first, crag.timeZone, periods[1]) && clear_forecast;
    days_.push(first);
  }

  for (let i = 2; i < periods.length; i++) {
    const b = periods[i];
    const last = days_[days_.length - 1];
    if ((!half_day && i % 2 === 0) || (half_day && i % 2 != 0)) {
      const day: DayDraft = { ...b };
      if (half_day && i === periods.length - 1) {
        end_date = longDate(b.endTime, crag.timeZone);
        clear_forecast = describeDay(day, crag.timeZone, null) && clear_forecast;
      }
      days_.push(day);
    } else {
      start_date = (start_date) ? start_date : longDate(b.startTime, crag.timeZone);
      end_date = longDate(last.endTime, crag.timeZone);
      clear_forecast = describeDay(last, crag.timeZone, b) && clear_forecast;
    }
  }

  const forecasts = {
    crag_index: crag.number,
    border_class: '',
    periods: days_ as ForecastDay[],
  };

  forecasts.border_class = (clear_forecast) ? 'tw-border-green' : 'tw-border-yellow';
  // Color the bottom border of each day name by whether that day or night has precipitation
  forecasts.periods.forEach(p => {
    const icons = [p.icon_left, p.icon_right, p.night_icon_left, p.night_icon_right].join(' ');
    p.day_border_class = PRECIPITATION.test(icons) ? 'tw-border-b-yellow' : 'tw-border-b-green';
  });

  byId("last-forecast-"+crag.number).innerHTML = (updated) ? "updated " + timeSince(new Date(updated)) + " ago" : "";
  byId("forecast-start-"+crag.number).innerHTML = start_date;
  byId("forecast-end-"+crag.number).innerHTML = end_date;
  byId("forecast-"+crag.number).innerHTML = String(template_weather_forecasts(forecasts));

  document.querySelectorAll<HTMLElement>('#forecast-'+crag.number+' .forecast-day').forEach(day => {
    day.addEventListener("mouseenter", () => {
      day.innerHTML = dayMonth(day.dataset.date!);
    });
    day.addEventListener("mouseleave", () => {
      day.innerHTML = dayName(day.dataset.date!);
    });
  });

  //TODO show error in UI
  const hourly = pageData['hourly_' + officeKey(crag)];
  if (hourly) {
    populateHourlyForecasts(crag.number, crag.timeZone, days_[0].startTime, hourly);
  } else {
    console.warn('Hourly forecast not available for ' + crag.office)
  }
}

/**
 * Groups the hourly forecast into the seven days of the week starting with week_start_time
 * (Monday first), for the hourly view under each day
 */
function populateHourlyForecasts(crag_index: number, timeZone: string, week_start_time: string, data: HourlyForecast): void {
  const week: HourlyCell[][] = [[], [], [], [], [], [], []];

  const lat = data.geometry.coordinates[0][0][1];
  const long = data.geometry.coordinates[0][0][0];
  const times = SunCalc.getTimes(new Date(), lat, long);
  const sunrise = +hour(times.sunrise, timeZone);
  const sunset = +hour(times.sunset, timeZone);

  for (const period of data.properties.periods) {
    const icons = iconParts(period.icon, 11);
    const cellHour = hour(period.startTime, timeZone);
    const isDaytime = (+cellHour < sunrise || +cellHour > sunset) ? false : true;
    const svg = iconToSVG(isDaytime ? 'day' : 'night', icons[1].split(",")[0]);
    if (inWeek(period.startTime, week_start_time, timeZone)) {
      week[days.indexOf(weekday(period.startTime, timeZone).toLowerCase())].push({
        hour: cellHour,
        isDaytime,
        svg,
        shortForecast: period.shortForecast,
        temperature: period.temperature,
        border_class: PRECIPITATION.test(svg) ? 'tw-border-yellow' : 'tw-border-green',
      });
    }
  }

  // if less than 24, fill in the blanks with na.svg and delete the one that
  // don't matter
  for (const value of week) {
    if(value.length < 24) {
      value.sort(function(a, b) { return +a.hour - +b.hour; });
      const last_hour = +value[value.length-1].hour;
      const first_hour = +value[0].hour;
      if(first_hour > 0) {
        for (let i=first_hour-1; i >= 0; i--) {
          let isDaytime = (i < sunrise || i > sunset) ? false : true;
          let svg = (i < sunrise || i > sunset) ? 'night_na' : 'day_na';
          value.unshift({
            'hour': i.toString().padStart(2, '0'),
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
            'hour': i.toString().padStart(2, '0'),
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

  hourlyByCrag[crag_index] = week;
}

function populateObservations(crag: Crag, data: Observation[] = []): void {
  if (!data || !data.length) {
    console.warn('No observations available for ' + crag.station);
    byId("observation-"+crag.number).innerHTML = '<div class="tw-w-full tw-border tw-border-solid tw-border-light-gray tw-px-4 tw-py-8 tw-text-center tw-text-gray tw-text-base">Current and past observations not available at this time.</div>';
    return;
  }

  // Latest report can be missing fields (e.g. temperature), so use the most recent one that has a temperature
  const latest = data.find(d => d.properties.temperature?.value != null) || data[0];
  const props = latest.properties;

  const toF = (c: number) => (c*(9/5)+32).toFixed(0);
  const curr_temp = (props.temperature?.value != null) ? toF(props.temperature.value) : '--';
  const times = SunCalc.getTimes(new Date(), crag.coordinates[1], crag.coordinates[0]);
  const observations: Observations = {
    distance: getDistanceFromLatLonInMi(crag.coordinates[1], crag.coordinates[0], latest.geometry.coordinates[1], latest.geometry.coordinates[0]).toFixed(2),
    curr_timestamp: timeSince(new Date(props.timestamp)),
    curr_temp,
    curr_heat_index: (props.heatIndex?.value && curr_temp != toF(props.heatIndex.value)) ? toF(props.heatIndex.value) : null,
    // (a missing direction reads as undefined, as before)
    curr_wind: (props.windSpeed?.value) ? (props.windSpeed.value * 2.23694).toFixed(0) + "mph " + getDirection(props.windDirection?.value as number) : null,
    curr_wind_chill: (props.windChill?.value) ? toF(props.windChill.value) : null,
    curr_humidity: (props.relativeHumidity?.value) ? props.relativeHumidity.value.toFixed(0) : null,
    sunrise: clock(times.sunrise, crag.timeZone),
    sunset: clock(times.sunset, crag.timeZone),
  };

  const recent = data.filter(
    period => new Date(period.properties.timestamp).getTime() >= new Date(data[0].properties.timestamp).getTime() - 2 * 24 * 60 * 60 * 1000
  );

  // Stations file a routine report once an hour plus specials in between, and each one's
  // precipitationLastHour is a running total since the previous routine report. Bucket reports
  // into the hour ending at the routine report (most common minute) and keep the max per bucket.
  const minuteCounts: Record<number, number> = {};
  recent.forEach(i => {
    const m = new Date(i.properties.timestamp).getUTCMinutes();
    minuteCounts[m] = (minuteCounts[m] || 0) + 1;
  });
  // (ties keep the earlier minute; the 0 start only matters when there are no reports)
  const routineMinute = +Object.keys(minuteCounts).map(Number).reduce((a, b) => minuteCounts[a] >= minuteCounts[b] ? a : b, 0);

  const buckets = new Map<number, number>();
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
    byId("overview-"+crag.number).classList.add('tw-border-mid-gray');
    byId("precip-total-"+crag.number).innerHTML = "n/a";
    byId("precip-period-"+crag.number).innerHTML = "not measured";
    byId("observation-"+crag.number).insertAdjacentHTML("afterbegin", String(template_weather_observations(observations)));
    d3.select("#precip-"+crag.number).append("text")
      .attr("x", "50%").attr("y", "50%")
      .attr("text-anchor", "middle").attr("dominant-baseline", "middle")
      .attr("fill", "currentColor")
      .text("Precipitation not reported by this station");
    return;
  }

  let border_class;
  if((data[0].properties.precipitationLastHour?.value ?? 0) > 0) {
    border_class = 'tw-border-light-red';
  } else if(total_inches > 0) {
    border_class = 'tw-border-yellow';
  } else {
    border_class = 'tw-border-green';
  }

  byId("overview-"+crag.number).classList.add(border_class);
  byId("precip-total-"+crag.number).innerHTML = (total_inches < 0.005 && total_inches > 0) ? "< 0.005 inches" : total_inches.toFixed(2) + " inches";
  byId("precip-period-"+crag.number).innerHTML = "last " + timeSince(parseDate(precips[precips.length-1].date.replace(' ', 'T')), parseDate(precips[0].date.replace(' ', 'T')));
  byId("observation-"+crag.number).insertAdjacentHTML("afterbegin", String(template_weather_observations(observations)));
  graph_precip(crag.number, precips);
}

/**
 * Converts a weather.gov quantitative value to inches; missing values count as no precipitation
 */
function precipToInches(q: Quantity | undefined): number {
  if (!q || q.value == null) return 0;
  switch (q.unitCode) {
    case 'wmoUnit:m': return q.value * 39.3701;
    case 'wmoUnit:cm': return q.value / 2.54;
    default: return q.value / 25.4; // wmoUnit:mm
  }
}

function graph_precip(crag_index: number, readings: { precip: number; date: string }[]): void {
  const svg = d3.select<SVGSVGElement, unknown>("#precip-"+crag_index);
  const margin = {top: 20, right: 15, bottom: 20, left: 15};
  const width = +svg.attr("width") - margin.left - margin.right;
  const height = +svg.attr("height") - margin.top - margin.bottom;
  let g = svg.append("g").attr("transform", "translate(" + margin.left + "," + margin.top + ")");

  const parseTime = d3.timeParse("%Y-%m-%d %H:%M");

  const x = d3.scaleTime()
    .rangeRound([0, width]);

  const y = d3.scaleLinear()
    .rangeRound([height, 0]);

  type Point = { precip: number; date: Date };
  const line = d3.line<Point>()
    .x(function(d) { return x(d.date); })
    .y(function(d) { return y(d.precip); });

  const data: Point[] = readings.map(i => ({ precip: i.precip, date: parseTime(i.date)! }));

  x.domain(d3.extent(data, function(d) { return d.date; }) as [Date, Date]);
  y.domain(d3.extent(data, function(d) { return d.precip; }) as [number, number]);

  // Rolling 24 hour total, drawn faintly behind the hourly line on its own scale
  const day = 24 * 60 * 60 * 1000;
  const rolling = data.map(d => ({
    date: d.date,
    total: data.reduce((sum, p) => (p.date <= d.date && +p.date > +d.date - day) ? sum + p.precip : sum, 0)
  })).sort((a, b) => +a.date - +b.date);
  const yRolling = d3.scaleLinear()
    .domain([0, d3.max(rolling, d => d.total) || 1])
    .rangeRound([height, 0]);

  const rollingArea = d3.area<{ date: Date; total: number }>()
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
  const latest = +d3.max(data, d => d.date)!;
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
 */
function setDayBorders(crag_index: string, show: boolean): void {
  document.querySelectorAll<HTMLElement>('#forecast-'+crag_index+' .forecast-day').forEach(el => {
    if (!el.dataset.border) return;
    el.classList.toggle(el.dataset.border, show);
  });
}

function normalizePage(): void {
  document.querySelectorAll('.hourly-forecast').forEach(el => {
    el.classList.remove('tw-flex');
    el.classList.add('tw-hidden');
  });
  document.querySelectorAll<HTMLElement>('.forecast-day').forEach(el => {
    el.dataset.active = 'false';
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

const stateSel = document.getElementById("stateSel") as HTMLSelectElement;
const citySel = document.getElementById("citySel") as HTMLSelectElement;

if (document.body.contains(weather_section)) {
  // Earlier versions cached crags in localStorage; clear what they left behind
  Object.keys(localStorage)
    .filter(key => key.startsWith('crag-') || key === 'region-selector')
    .forEach(key => localStorage.removeItem(key));

  const crags: Crag[] = crags_config.map((crag, i) => ({
    ...crag,
    number: i,
    slug: slugify(crag.name),
    timeZone: tzlookup(crag.coordinates[1], crag.coordinates[0])
  }));
  if (weather_section!.dataset.metro !== undefined) {
    populateOverview(crags);
  } else {
    crags.forEach(populate);
  }

  // picking a metro goes straight to its page; a state change lists its metros
  // under a "Select metro" placeholder and waits for a pick
  const goToMetro = (city: string, state: string) => {
    window.location.href = '/crags/' + slugify(city) + '-' + slugify(state) + '-weather.html';
  };

  stateSel.onchange = function () {
    citySel.length = 0;
    const placeholder = new Option("Select metro", "", true, true);
    placeholder.disabled = true;
    citySel.add(placeholder);
    states[stateSel.value].split("|").forEach(city => citySel.add(new Option(city, city)));
    citySel.focus();
  }

  citySel.onchange = function () {
    if (citySel.value) goToMetro(citySel.value, stateSel.value);
  }
}

// load the hourly forecast for a particular day
weather_section?.addEventListener("click", function(event) {
  const dayEl = (event.target as Element).closest<HTMLElement>('.forecast-day');
  if (!dayEl) return;
  const crag_index = dayEl.dataset.crag!;
  const day_index = dayEl.dataset.day!;
  const date = dayName(dayEl.dataset.date!).toLowerCase();
  const is_active = (dayEl.dataset.active == 'true');

  const hourly_forecast = (window.outerWidth > 480) ?
    byId('hourly-forecast-'+crag_index) :
    byId('hourly-forecast-'+crag_index+'-'+day_index);
  const daytime = byId(crag_index+'-daytime-'+day_index);
  const nighttime = byId(crag_index+'-nighttime-'+day_index);
  if(is_active) {
    hourly_forecast.classList.remove('tw-flex');
    hourly_forecast.classList.add('tw-hidden');
    dayEl.classList.remove('tw-bg-light-gray');
    dayEl.dataset.active = 'false';
    setDayBorders(crag_index, true);
    daytime.classList.add('tw-bg-white');
    daytime.classList.remove('tw-bg-near-white');
    nighttime.classList.add('tw-bg-mid-gray');
    nighttime.classList.remove('tw-bg-gray');
  } else {
    document.querySelectorAll<HTMLElement>('#forecast-'+crag_index+' .forecast-day').forEach(el => {
      el.dataset.active = 'false';
      el.classList.remove('tw-bg-light-gray');
    });
    dayEl.classList.add('tw-bg-light-gray');
    dayEl.dataset.active = 'true';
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

  hourly_forecast.innerHTML = String(template_weather_hourly(hourlyByCrag[+crag_index][days.indexOf(date)]));
});


document.getElementById("settings-toggle")?.addEventListener("click", function(this: HTMLElement) {
  const settings = byId("settings");
  if (settings.classList.contains('open')) {
    settings.classList.remove('open');
    this.textContent = this.textContent!.replace("Hide", "Show");
    settings.style.display = "none";
  } else {
    settings.classList.add('open');
    this.textContent = this.textContent!.replace("Show", "Hide");
    settings.style.display = "block";
  }
});

document.getElementById("issues-toggle")?.addEventListener("click", function(this: HTMLElement) {
  const issues = byId("issues");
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
