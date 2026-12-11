import { getJSON } from './modules/utils/http.ts';
import type { SphinxData } from './types/sphinx.ts';

// /sphinx/stats: draws its charts from sphinx.json. d3 is a separate chunk, loaded only for them.
if (document.querySelector(".sphinx-chart")) {
  getJSON<SphinxData>('/assets/json/sphinx.json')
    .then(data => import('./sphinx-charts.ts')
      .then(({ default: renderCharts }) => renderCharts(data)))
    .catch(error => console.log(error));
}
