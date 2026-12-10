/**
 * Interactive GPX Map with Distance Slider
 *
 * Displays a GPX track on a Leaflet map with a slider to progressively
 * reveal the path from start to finish based on distance.
 */

function init(): void {
  const mapContainer = document.getElementById('gpx-map');
  if (!mapContainer) return;

  const gpxUrl = mapContainer.dataset.track;
  if (!gpxUrl) {
    console.error('GPX map: No track URL specified in data-track attribute');
    return;
  }

  // Initialize the map
  const map = L.map('gpx-map', {
    scrollWheelZoom: false
  });

  // OpenSnowMap pistes tiles
  L.tileLayer('https://tiles.opensnowmap.org/pistes/{z}/{x}/{y}.png', {
    maxZoom: 18
  }).addTo(map);

  // Track data
  const trackCoords: L.LatLngLiteral[] = [];
  let cumulativeDistances: number[] = [];
  let totalDistance = 0;

  // Polylines
  let ghostTrack: L.Polyline | null = null;
  let visibleTrack: L.Polyline | null = null;

  // Markers
  let endMarker: L.Marker | null = null;

  // UI elements
  const slider = document.getElementById('gpx-distance-slider') as HTMLInputElement;

  /**
   * Calculate distance between two points using Haversine formula
   */
  function haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371000; // Earth's radius in meters
    const phi1 = lat1 * Math.PI / 180;
    const phi2 = lat2 * Math.PI / 180;
    const deltaPhi = (lat2 - lat1) * Math.PI / 180;
    const deltaLambda = (lon2 - lon1) * Math.PI / 180;

    const a = Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
      Math.cos(phi1) * Math.cos(phi2) *
      Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
  }

  /**
   * Calculate cumulative distances for all track points
   */
  function calculateCumulativeDistances(coords: L.LatLngLiteral[]) {
    const distances = [0];
    let total = 0;

    for (let i = 1; i < coords.length; i++) {
      const dist = haversineDistance(
        coords[i - 1].lat, coords[i - 1].lng,
        coords[i].lat, coords[i].lng
      );
      total += dist;
      distances.push(total);
    }

    return { distances, total };
  }

  /**
   * Get track points up to a given distance
   */
  function getPointsUpToDistance(targetDistance: number): L.LatLngLiteral[] {
    if (trackCoords.length < 2) return trackCoords;
    if (targetDistance <= 0) return [trackCoords[0], trackCoords[0]]; // Polyline needs 2+ points
    if (targetDistance >= totalDistance) return trackCoords;

    const points: L.LatLngLiteral[] = [];
    for (let i = 0; i < cumulativeDistances.length; i++) {
      if (cumulativeDistances[i] <= targetDistance) {
        points.push(trackCoords[i]);
      } else {
        // Interpolate the final point
        const prevDist = cumulativeDistances[i - 1];
        const currDist = cumulativeDistances[i];
        const ratio = (targetDistance - prevDist) / (currDist - prevDist);

        const prevPoint = trackCoords[i - 1];
        const currPoint = trackCoords[i];

        points.push({
          lat: prevPoint.lat + (currPoint.lat - prevPoint.lat) * ratio,
          lng: prevPoint.lng + (currPoint.lng - prevPoint.lng) * ratio
        });
        break;
      }
    }

    return points;
  }

  /**
   * Update the visible track based on slider value
   */
  function updateTrack(distanceMeters: number): void {
    const points = getPointsUpToDistance(distanceMeters);

    if (visibleTrack) {
      visibleTrack.setLatLngs(points);
    }

    // Update end marker position
    if (endMarker && points.length > 0) {
      const lastPoint = points[points.length - 1];
      endMarker.setLatLng([lastPoint.lat, lastPoint.lng]);
    }
  }

  /**
   * Handle slider input
   */
  function onSliderInput(): void {
    const percent = parseFloat(slider.value);
    const distanceMeters = (percent / 100) * totalDistance;
    updateTrack(distanceMeters);
  }

  // Custom marker icons
  const startIcon = L.divIcon({
    className: 'gpx-marker-start',
    html: '<div style="background:#19a974;width:14px;height:14px;border-radius:50%;border:2px solid white;box-shadow:0 2px 4px rgba(0,0,0,0.3);"></div>',
    iconSize: [14, 14],
    iconAnchor: [7, 7]
  });

  const endIcon = L.divIcon({
    className: 'gpx-marker-end',
    html: '<div style="background:#FF725C;width:14px;height:14px;border-radius:50%;border:2px solid white;box-shadow:0 2px 4px rgba(0,0,0,0.3);"></div>',
    iconSize: [14, 14],
    iconAnchor: [7, 7]
  });

  /**
   * Recursively flatten nested coordinate arrays and filter valid points
   */
  // getLatLngs() nests arrays for multi-part lines and polygons
  type NestedLatLngs = L.LatLng | NestedLatLngs[];
  function flattenCoords(arr: NestedLatLngs[], result: L.LatLngLiteral[]): void {
    if (!Array.isArray(arr)) return;
    for (const item of arr) {
      if (item && !Array.isArray(item) && typeof item.lat === 'number' && typeof item.lng === 'number') {
        result.push({ lat: item.lat, lng: item.lng });
      } else if (Array.isArray(item)) {
        flattenCoords(item, result);
      }
    }
  }

  // Load GPX using leaflet-gpx plugin (don't add to map, just parse)
  const gpxLayer = new L.GPX(gpxUrl, {
    async: true,
    marker_options: {
      startIconUrl: '',
      endIconUrl: '',
      shadowUrl: ''
    }
  });

  gpxLayer.on('loaded', function () {
    // Extract coordinates from the GPX layer
    gpxLayer.getLayers().forEach(layer => {
      if (layer instanceof L.Polyline) {
        flattenCoords(layer.getLatLngs() as NestedLatLngs[], trackCoords);
      }
    });

    if (trackCoords.length === 0) {
      console.error('GPX map: No track coordinates found');
      return;
    }

    // Calculate distances
    const result = calculateCumulativeDistances(trackCoords);
    cumulativeDistances = result.distances;
    totalDistance = result.total;

    // Create ghost track (full track, faded)
    ghostTrack = L.polyline(trackCoords, {
      color: '#666666',
      weight: 4,
      opacity: 0.3
    }).addTo(map);

    // Create visible track (will be updated by slider)
    visibleTrack = L.polyline(trackCoords, {
      color: '#FF725C',
      weight: 4,
      opacity: 0.9
    }).addTo(map);

    // Add start marker
    L.marker([trackCoords[0].lat, trackCoords[0].lng], {
      icon: startIcon
    }).addTo(map);

    // Add end marker (initially at end of track)
    const lastPoint = trackCoords[trackCoords.length - 1];
    endMarker = L.marker([lastPoint.lat, lastPoint.lng], {
      icon: endIcon
    }).addTo(map);

    // Fit map to track bounds with padding
    map.fitBounds(ghostTrack.getBounds(), {
      padding: [30, 30]
    });

    // Set slider to 100% (full track visible)
    slider.value = '100';

    // Enable slider
    slider.disabled = false;
    slider.addEventListener('input', onSliderInput);

  }).on('error', function (e: L.LeafletEvent) {
    console.error('GPX map: Failed to load GPX file', e);
  });

}

init();
