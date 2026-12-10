import { defineConfig } from 'vite';
import fs from 'node:fs';

const js = name => `source/assets/js/${name}`;

// One bundle per page script; Jekyll pages list the ones they need in `js_includes`.
const entries = {
  archive: js('archive.js'),
  index: js('index.js'),
  post: js('post.js'),
  commons: js('commons.js'),
  avy: js('avy.js'),
  logBook: js('logBook.js'),
  getInvolved: js('get-involved.js'),
  taylor: js('taylor.js'),
  trad: js('trad.js'),
  trip: js('trip.js'),
  gpxMap: js('gpx-map.js'),
  tripArchive: js('trip-archive.js'),
  weather: js('weather.js'),
  sphinx: js('sphinx.js'),
  sphinxStats: js('sphinx-stats.js'),
  sphinxWeekly: js('sphinx-weekly.js'),
  sphinxDeps: js('sphinx-deps.js'),
  styles: 'source/assets/css/tailwind.css',
};

/**
 * Writes source/_data/asset-manifest.json in the flat shape the Jekyll layout reads:
 * { "weather.js": "js/weather.abc123.js", "styles.css": "css/styles.abc123.css" }
 */
function jekyllManifest() {
  return {
    name: 'jekyll-asset-manifest',
    writeBundle(_options, bundle) {
      const manifest = {};
      for (const file of Object.values(bundle)) {
        if (file.type === 'chunk' && file.isEntry && file.name !== 'styles') {
          manifest[`${file.name}.js`] = file.fileName;
        } else if (file.type === 'asset' && file.fileName.endsWith('.css')) {
          manifest[file.names[0]] = file.fileName;
        }
      }
      fs.writeFileSync('source/_data/asset-manifest.json', JSON.stringify(manifest, null, 2) + '\n');
    },
  };
}

export default defineConfig({
  // URL the built files are served from; used for imports between chunks
  base: '/assets/dist/',
  publicDir: false,
  plugins: [jekyllManifest()],
  build: {
    outDir: 'source/assets/dist',
    emptyOutDir: true,
    rollupOptions: {
      input: entries,
      output: {
        entryFileNames: 'js/[name].[hash].js',
        chunkFileNames: 'js/[name].[hash].js',
        assetFileNames: 'css/[name].[hash][extname]',
      },
    },
  },
});
