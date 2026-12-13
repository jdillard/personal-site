import { getJSON } from './modules/utils/http.ts';
import { parallaxCover, balanceTitle } from './modules/post-layout.ts';
import { related } from './modules/related.ts';
import type { Feed, Resource, Trip } from './types/feeds.ts';

import reportTemplate, { type AvalancheReport } from './templates/avalanche_report.ts';
import resourcesTemplate from './templates/resources-simple.ts';
import tripsTemplate from './templates/recent_trips.ts';

parallaxCover();

/* Get Involved: resources for this trip's state (or "All") and type */
const resourcesEl = document.getElementById("resources");
if (resourcesEl) {
  getJSON<Resource[]>('/assets/json/get-involved.json')
    .then(data => {
      const { state, type } = resourcesEl.dataset;
      const list = data
        .filter(r => (r.states.includes(state ?? '') || r.states.includes('All')) && r.types.includes(type ?? ''))
        .map(r => ({ title: r.name, url: r.url, desc: r.desc.split(" ").slice(0, 8).join(" ") }));
      resourcesEl.innerHTML = String(resourcesTemplate(list));
    })
    .catch(error => console.log(error));
}

/* Avalanche report: by forecast zone (data-center/data-zone) or by coordinates (data-lat/data-long) */
type ReportJson = AvalancheReport['data'] & {
  /** Avalanche Canada forecast area */
  area_id?: string | number;
  /** ISO time */
  expires_at?: string;
};

const reportEl = document.getElementById("avalanche-report");
if (reportEl) {
  const { center, zone, region, lat, long } = reportEl.dataset;
  const byZone = center !== "";
  const file = byZone ? `${center}-${zone}` : `${lat}-${long}`;
  let mapUrl = byZone ? `/avy/${region}.html#zone-${center}-${zone}` : "/avy";

  getJSON<ReportJson>(`/assets/json/avalanche-reports/${file}.json`)
    .then(data => {
      // Canada reports link to their forecast area on the Canada region page
      if (data?.area_id) mapUrl = `/avy/canada.html#zone-${data.area_id}`;
      // avalanche.org asks that danger ratings be expired accordingly;
      // if the forecast has passed its expiration time, say so instead of
      // presenting stale ratings as current.
      if (data?.expires_at) data.expired = new Date(data.expires_at) <= new Date();
      // a short day for narrow screens: "Saturday, December 05, 2026" -> "Sat, Dec 5"
      // and "Today"/"Tomorrow" by weekday (Avalanche Canada gives only the weekday)
      const weekday = (offset: number) => {
        const d = new Date();
        d.setDate(d.getDate() + offset);
        return d.toLocaleDateString("en-US", { weekday: "long" });
      };
      const relative: Record<string, string> = { [weekday(0)]: "Today", [weekday(1)]: "Tomorrow" };
      for (const day of data?.danger || []) {
        const m = /^(\w+), (\w+) (\d+), \d{4}$/.exec(day.valid_day || "");
        day.short_day = m ? `${m[1].slice(0, 3)}, ${m[2].slice(0, 3)} ${Number(m[3])}` : day.valid_day;
        day.relative_day = relative[(day.valid_day || "").split(",")[0]];
      }
      reportEl.innerHTML = String(reportTemplate({ map_url: mapUrl, data }));
    })
    .catch(error => console.log(error));
}

/* Related trips: a tab per type and a list of that type's other trips */
const container = document.getElementById("trips");

function showRelated(selected?: string): void {
  if (!container) return;
  getJSON<Feed<Trip>>('/assets/json/trips.json')
    .then(feed => {
      const { types, list, info } = related(feed.data, container.dataset.trip, selected, container.dataset.type);
      container.innerHTML = String(tripsTemplate({ types, trips: list.slice(0, 5), trip_info: info }));
    })
    .catch(error => console.log(error));
}

showRelated();

container?.addEventListener('click', event => {
  const target = event.target as Element;
  const tab = target.closest<HTMLElement>('.related-top-nav');
  if (tab) {
    container.dataset.type = tab.dataset.type;
    showRelated();
    return;
  }
  const item = target.closest<HTMLElement>('.related-side-nav');
  if (item) showRelated(item.dataset.trip);
});

balanceTitle();
