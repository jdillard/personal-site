import axios from 'axios';

// webpack's publicPath is '' (page-relative); lazy chunks live under /assets/dist/
__webpack_public_path__ = "/assets/dist/";  // eslint-disable-line no-undef, camelcase

// /sphinx overview: draws its charts from sphinx.json. d3 is a separate chunk, loaded only for them.
if (document.querySelector(".sphinx-chart")) {
  axios.get('/assets/json/sphinx.json')
    .then(response => import(/* webpackChunkName: "sphinx-charts" */ './sphinx-charts')
      .then(({ default: renderCharts }) => renderCharts(response.data)))
    .catch(error => console.log(error));
}
