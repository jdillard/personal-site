// leaflet-gpx (loaded from a CDN on trip pages) adds L.GPX; it ships no types.
import 'leaflet';

declare module 'leaflet' {
  interface GPXOptions {
    async?: boolean;
    marker_options?: { startIconUrl?: string; endIconUrl?: string; shadowUrl?: string };
  }

  /** Parses a GPX file into a layer group of tracks; fires "loaded" or "error". */
  class GPX extends FeatureGroup {
    constructor(url: string, options?: GPXOptions);
  }
}
