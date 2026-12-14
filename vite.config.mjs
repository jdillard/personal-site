import { defineConfig } from 'vite';
import fs from 'node:fs';

const js = name => `source/assets/js/${name}`;

// One bundle per page script; Jekyll pages list the ones they need in `js_includes`.
const entries = {
  archive: js('archive.ts'),
  index: js('index.ts'),
  post: js('post.ts'),
  commons: js('commons.ts'),
  avy: js('avy.js'),
  logBook: js('logBook.ts'),
  getInvolved: js('get-involved.ts'),
  taylor: js('taylor.ts'),
  trad: js('trad.ts'),
  trip: js('trip.ts'),
  gpxMap: js('gpx-map.ts'),
  tripArchive: js('trip-archive.ts'),
  weather: js('weather.ts'),
  weatherMetro: js('weather-metro.ts'),
  sphinx: js('sphinx.ts'),
  sphinxStats: js('sphinx-stats.ts'),
  sphinxWeekly: js('sphinx-weekly.ts'),
  sphinxDeps: js('sphinx-deps.ts'),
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
