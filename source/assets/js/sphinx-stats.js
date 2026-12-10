import { getJSON } from './modules/utils/http.js';

// webpack's publicPath is '' (page-relative); lazy chunks live under /assets/dist/
__webpack_public_path__ = "/assets/dist/";  // eslint-disable-line no-undef, camelcase

// /sphinx/stats: draws its charts from sphinx.json. d3 is a separate chunk, loaded only for them.
if (document.querySelector(".sphinx-chart")) {
  getJSON('/assets/json/sphinx.json')
    .then(data => import(/* webpackChunkName: "sphinx-charts" */ './sphinx-charts')
      .then(({ default: renderCharts }) => renderCharts(data)))
    .catch(error => console.log(error));
}
