import u from 'umbrellajs';
import axios from 'axios';

const report_template = require("./templates/avalanche_report.hbs");
const resources_template = require("./templates/resources-simple.hbs");
const trips_template = require("./templates/recent_trips.hbs");

/* parallax on blog posts with cover image */
const parallaxImage = document.getElementById('ParallaxImage');
let windowScrolled;

window.addEventListener('scroll', () => {
  windowScrolled = window.pageYOffset || document.documentElement.scrollTop;
  parallaxImage.style.transform = 'translate3d(0, ' + windowScrolled / 4 + 'px, 0)';
});

/* Populate Get Involved section */
(async () => {
  try {
    const response = await axios.get('/assets/json/get-involved.json');
    resources(response.data);
  } catch (error) {
    // call local file on 403
    console.log(error);
  }
})();

function resources(data=[]) {
  const resource_element = document.getElementById("resources");
  const resource_list = data
          .filter(resource => (resource.states.includes(resource_element.dataset.state) || resource.states.includes('All')) && (resource.types.includes(resource_element.dataset.type)))
          .map(r => ({ 'title': r.name, 'url': r.url, 'desc': r.desc.split(" ").slice(0,8).join(" ") }));
  resource_element.innerHTML = resources_template(resource_list);
}

/* Populate Avalanche Report */
const report_element = document.getElementById("avalanche-report")
if(report_element) {
  let left = ""
  let right = ""
  let avyMapUrl = ""
  if (report_element.dataset.center != "") {
    left = report_element.dataset.center
    right = report_element.dataset.zone
    avyMapUrl = `/avy/${report_element.dataset.region}.html#zone-${left}-${right}`
  } else {
    left = report_element.dataset.lat
    right = report_element.dataset.long
    avyMapUrl = "/avy"
  }

  (async () => {
    try {
      const response = await axios.get(`/assets/json/avalanche-reports/${left}-${right}.json`);
      const data = response.data;
      // Canada reports link to their forecast area on the Canada region page
      if (data && data.area_id) {
        avyMapUrl = `/avy/canada.html#zone-${data.area_id}`;
      }
      // avalanche.org asks that danger ratings be expired accordingly;
      // if the forecast has passed its expiration time, say so instead of
      // presenting stale ratings as current.
      if (data && data.expires_at) {
        data.expired = new Date(data.expires_at) <= new Date();
      }
      // a short day for narrow screens: "Saturday, December 05, 2026" -> "Sat, Dec 5"
      (data && data.danger || []).forEach((day) => {
        const m = /^(\w+), (\w+) (\d+), \d{4}$/.exec(day.valid_day || "");
        day.short_day = m ? `${m[1].slice(0, 3)}, ${m[2].slice(0, 3)} ${Number(m[3])}` : day.valid_day;
      });
      report_element.innerHTML = report_template({"map_url": avyMapUrl, "data": data});
    } catch (error) {
      // call local file on 403
      console.log(error);
    }
  })();
}

/* Populate Recent Trips */
(async () => {
  try {
    const response = await axios.get('/assets/json/trips.json');
    const trips_element = document.getElementById("trips");
    trips(response.data, trips_element.dataset.trip, false, trips_element.dataset.type);
  } catch (error) {
    // call local file on 403
    console.log(error);
  }
})();

function trips(trips=[], current_trip, active_trip, active_type) {
  const types = [];
  trips.data.forEach(trip => {
    const found = types.some(el => el.type === trip.type);
    if(!found) {
      if(trip.type === active_type) {
        types.push({"bg_class": "tw-bg-light-red", "type": trip.type});
      } else {
        types.push({"bg_class": "tw-bg-silver", "type": trip.type});
      }
    }
  });
  const related_trips = trips.data.reduce((res, trip) => {
    if(trip.type == active_type && trip.title != current_trip) {
      if((active_trip && active_trip == trip.title) || (!active_trip && res.length == 0)) {
        trip['border_class'] = 'tw-border-light-red';
        trip['text_class'] = 'tw-text-light-red';
      } else {
        trip['border_class'] = 'tw-border-white';
        trip['text_class'] = 'tw-text-black/70';
      }
      const date = new Date(trip['date_published']);
      trip['date_published'] = date.toLocaleDateString("en-US", { year: 'numeric', month: 'long', day: 'numeric' });
      res.push(trip);
    }
    return res;
  }, []);
  let trip_info;
  if(active_trip) {
    trip_info = related_trips.find(o => o.title === active_trip);
  } else {
    trip_info = related_trips[0];
  }
  const trips_list = {"types": types, "trips": related_trips.slice(0, 5), "trip_info": trip_info};
  const trips_element = document.getElementById("trips");
  trips_element.innerHTML = trips_template(trips_list);
}

/* fetch trips data */
const fetchTripsData = async () => {
  try {
    return await axios.get('/assets/json/trips.json');
  } catch (error) {
    console.log(error);
    throw error;
  }
};

/* recent trips nav */
u("#trips").on('click', '.related-top-nav', async node => {
  try {
    const response = await fetchTripsData();
    const trips_element = document.getElementById("trips");
    trips_element.dataset.type = u(node.target).data('type');
    trips(response.data, trips_element.dataset.trip, false, u(node.target).data('type'));
  } catch (error) {
    // call local file on 403
    console.log(error);
  }
})

u("#trips").on('click', '.related-side-nav', async node => {
  try {
    const response = await fetchTripsData();
    const trips_element = document.getElementById("trips");
    trips(response.data, trips_element.dataset.trip, u(node.target).data('trip'), trips_element.dataset.type);
  } catch (error) {
    // call local file on 403
    console.log(error);
  }
})

/* If title breaks, break it in half */
const title = document.querySelector("h1");
const copy = title.cloneNode(true);
    copy.innerHTML = 'A';
    title.after(copy)

if (copy.clientHeight < title.clientHeight) {
    const words = title.innerHTML.split(' ');
    const firstLine = words.slice(0,Math.round(words.length/2))
    const secondLine = words.slice(Math.round(words.length/2))
    title.innerHTML = firstLine.join(' ') + '<br />' + secondLine.join(' ');
}
copy.remove();