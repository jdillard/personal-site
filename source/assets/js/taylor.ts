/**
 * @fileoverview Taylor's Tides application
 *
 * This module handles tide predictions for Taylor Dock, displaying low tide times
 * that occur during daylight hours. It also provides a way to view GitHub issues
 * related to the application.
 */

import { getJSON } from './modules/utils/http.ts';
import { byId } from './modules/utils/dom.ts';
import { html } from './modules/utils/html.ts';
import template_tide_predictions, { type TideDay, type TideWeeks } from './templates/taylor_tides.ts';

/** NOAA datagetter predictions: t is station-local "YYYY-MM-DD HH:MM", v is height in feet as a string */
interface Prediction { t: string; v: string }
interface LowTide { t: Date; v: number }
interface Streak { start?: Date; end?: Date }
interface Issue { html_url: string; title: string }

// Max tide height (ft, MLLW) that keeps the slackline dry
const MAX_TIDE_FT = 4;
// Only show low tides from FIRST_HOUR through LAST_HOUR (local, 24h)
const FIRST_HOUR = 6;
const LAST_HOUR = 21;

/**
 * Fetches GitHub issues with the 'taylor' label and displays them on the page
 * @async
 */
async function getIssues(): Promise<void> {
    try {
        const data = await getJSON<Issue[]>(
        'https://api.github.com/repos/jdillard/personal-site/issues',
        {
            params: {
                labels: 'taylor',
                state: 'open'
            }
        }
        );

        const issuesContainer = byId("issues");

        if(data.length) {
            const issuesHTML = html`${data.map(issue => html`<div class="tw-my-2">
                  <a class="tw-no-underline tw-relative tw-text-sm tw-text-black/70 hover:tw-text-light-red focus-visible:tw-text-light-red" href="${issue.html_url}">
                    ${issue.title}
                  </a>
                </div>`)}`;

            issuesContainer.innerHTML = String(issuesHTML);
        } else {
            issuesContainer.innerHTML = '<div class="tw-p-8 tw-text-center tw-text-silver tw-m-4 tw-border tw-border-solid tw-border-light-gray">No Issues Found.</div>';
        }
    } catch (error) {
        console.error('Error fetching GitHub issues:', error);

        byId("issues").innerHTML =
        '<div class="tw-p-8 tw-text-center tw-text-silver tw-m-4 tw-border tw-border-solid tw-border-light-gray">Unable to load issues. Please try again later.</div>';
    }
}

/**
 * Formats a date as YYYYMMDD
 * @param {Date} date - The date to format
 * @returns {string} - Formatted date string
 */
function formatDateYYYYMMDD(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}${month}${day}`;
}

/**
 * Fetches tide predictions from the NOAA API
 * @async
 */
async function fetchTidePredictions(): Promise<void> {
    try {
      // Calculate date range
      const today = new Date();
      const lastday = new Date(today);
      lastday.setDate(today.getDate() + 13);

      const todayString = formatDateYYYYMMDD(today);
      const lastdayString = formatDateYYYYMMDD(lastday);

      const data = await getJSON<{ predictions?: Prediction[] }>(
        'https://api.tidesandcurrents.noaa.gov/api/prod/datagetter',
        {
            params: {
                product: 'predictions',
                application: 'NOS.COOPS.TAC.WL',
                begin_date: todayString,
                end_date: lastdayString,
                datum: 'MLLW',
                station: '9449424',
                time_zone: 'lst_ldt', // station local time (Pacific)
                units: 'english',
                interval: 'h',
                format: 'json'
            }
        }
      );

      const predictions = data.predictions;
      if (!predictions || !Array.isArray(predictions)) {
        throw new Error('Invalid predictions data');
      }

      const lowTides = filterLowTides(predictions);
      const dayGroups = calculateTideStreaks(lowTides);
      const formattedData = organizeTideData(dayGroups);

      byId("dates").innerHTML = String(template_tide_predictions(formattedData));
    } catch (error) {
      console.error('Error fetching tide predictions:', error);

      byId("dates").innerHTML =
        '<div class="tw-p-8 tw-text-center tw-text-silver tw-m-4 tw-border tw-border-solid tw-border-light-gray">Error loading tide data.</div>';
    }
}

/**
 * Filters low tides during daylight hours
 * @param {Array} predictions - Raw tide predictions
 * @returns {Array} - Filtered low tides
 */
function filterLowTides(predictions: Prediction[]): LowTide[] {
    return predictions
      .map(prediction => {
        const regexMatch = /(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})/.exec(prediction.t);

        if (!regexMatch) return null;

        const [, year, month, day, hour, minute] = regexMatch;

        // Station-local wall-clock time; only used for display/grouping
        const localDate = new Date(
            parseInt(year),
            parseInt(month) - 1,
            parseInt(day),
            parseInt(hour),
            parseInt(minute)
        );

        const tide: LowTide = {
            t: localDate,
            v: parseFloat(prediction.v)
        };
        return tide;
      })
      .filter((item): item is LowTide =>
        item !== null &&
        item.v < MAX_TIDE_FT &&
        item.t.getHours() >= FIRST_HOUR &&
        item.t.getHours() <= LAST_HOUR
      );
}

/**
 * Calculates low tide streaks grouped by day
 * @param {Array} lowTides - Filtered low tides
 * @returns {Object} - Object with days as keys and arrays of tide streaks as values
 */
function calculateTideStreaks(lowTides: LowTide[]): Record<string, Streak[]> {
    const days: Record<string, Streak[]> = {};
    let currentStreak: Streak = {};

    lowTides.forEach((tide, index) => {
      const thisDate = new Date(tide.t);
      const nextTide = index < lowTides.length - 1 ? lowTides[index + 1] : null;
      const nextDate = nextTide ? new Date(nextTide.t) : null;

      // Check if consecutive on same day
      const isConsecutive = nextDate &&
        thisDate.getDate() === nextDate.getDate() &&
        nextDate.getHours() - thisDate.getHours() === 1;

      if (isConsecutive) {
        if (Object.keys(currentStreak).length > 0) {
          currentStreak.end = thisDate;
        } else {
          currentStreak.start = thisDate;
        }
      } else {
        // handle edge cases
        if (Object.keys(currentStreak).length === 0) {
          currentStreak.start = thisDate;
          currentStreak.end = thisDate;
        } else if (!currentStreak.end) {
          currentStreak.end = thisDate;
        }

        const dateKey = thisDate.toLocaleDateString("en-US");
        days[dateKey] = days[dateKey] || [];
        days[dateKey].push({...currentStreak});

        currentStreak = {};
      }
    });

    return days;
}

/**
 * Organizes tide data for display
 * @param {Object} dayGroups - Object with days as keys and arrays of tide streaks as values
 * @returns {Object} - Organized data for template rendering
 */
function organizeTideData(dayGroups: Record<string, Streak[]>): TideWeeks {
    const dates: TideWeeks = {
      thisweek: [],
      nextweek: []
    };

    const firstDate = Object.values(dayGroups)[0]?.[0]?.start;
    if (!firstDate) return dates;

    const nextWeekStart = new Date(firstDate);
    nextWeekStart.setHours(0);
    nextWeekStart.setDate(nextWeekStart.getDate() + 7);

    Object.values(dayGroups).forEach(streaks => {
      if (!streaks.length) return;

      const lowtides = streaks.flatMap(streak => {
        if (!streak.start || !streak.end) return [];

        const startTime = new Date(streak.start);
        const endTime = new Date(streak.end);

        return [{
          streak: `${startTime.toLocaleString('en-US', { hour: 'numeric', hour12: true })} - ${endTime.toLocaleString('en-US', { hour: 'numeric', hour12: true })}`
        }];
      });

      const currentDay = new Date(streaks[0].start!);
      const weekGroup = currentDay < nextWeekStart ? 'thisweek' : 'nextweek';

      const day: TideDay = {
        weekday: currentDay.toLocaleString('en-US', { weekday: 'short' }).toUpperCase(),
        date: `${currentDay.getMonth() + 1}/${currentDay.getDate()}`,
        lowtides
      };
      dates[weekGroup].push(day);
    });

    return dates;
}

// Initialize tide predictions on page load
document.addEventListener('DOMContentLoaded', fetchTidePredictions);

document.getElementById("issues-toggle")?.addEventListener('click', function(this: HTMLElement) {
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
