/**
 * Trips section module
 */
import { getJSON } from './utils/http.ts';
import { byId } from './utils/dom.ts';
import type { Feed, Trip } from '../types/feeds.ts';

import template from '../templates/latest_trips.ts';

const TRIPS_URL = '/assets/json/trips.json';
const DISPLAY_COUNT = 9;

/** Display trips sorted by most recent */
function displayTrips(trips: Feed<Trip>): void {
  const archive = byId('latest-trips');

  const sorted = [...trips.data].sort((a, b) =>
    new Date(b.date_published).getTime() - new Date(a.date_published).getTime()
  );

  archive.innerHTML = String(template(sorted.slice(0, DISPLAY_COUNT)));
}

/** Initialize the trips section */
export function init(): void {
  getJSON<Feed<Trip>>(TRIPS_URL)
    .then(data => displayTrips(data))
    .catch(error => console.log(error));
}
