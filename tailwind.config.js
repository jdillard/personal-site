/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './source/**/*.html',
    './source/**/*.md',
    './source/_data/*.yml',
    './source/assets/js/**/*.js',
    './source/assets/js/**/*.hbs',
    './tools/sphinx/templates/*.j2',
  ],
  prefix: 'tw-',
  corePlugins: {
    // Preflight stays off; normalize + base element styles come from assets/css/normalize.css and base.css
    preflight: false,
  },
  theme: {
    extend: {
      colors: {
        // Grayscale
        'near-black': '#111',
        'dark-gray': '#333',
        'mid-gray': '#555',
        'gray': '#777',
        'silver': '#999',
        'light-silver': '#aaa',
        'moon-gray': '#ccc',
        'light-gray': '#eee',
        'near-white': '#f4f4f4',

        // Brand colors
        'dark-red': '#e7040f',
        'red': '#ff4136',
        'light-red': '#ff725c',  // Primary brand color
        'orange': '#ff6300',
        'gold': '#ffb700',
        'yellow': '#ffd700',
        'light-yellow': '#fbf1a9',
        'purple': '#5e2ca5',
        'light-purple': '#a463f2',
        'dark-pink': '#d5008f',
        'hot-pink': '#ff41b4',
        'pink': '#ff80cc',
        'light-pink': '#ffa3d7',
        'dark-green': '#137752',
        'green': '#19a974',
        'light-green': '#9eebcf',
        'navy': '#001b44',
        'dark-blue': '#00449e',
        'blue': '#357edd',
        'light-blue': '#96ccff',
        'lightest-blue': '#cdecff',
        'washed-blue': '#f6fffe',
        'washed-green': '#e8fdf5',
        'washed-yellow': '#fffceb',
        'washed-red': '#ffdfdf',
      },
      screens: {
        // not-small / large breakpoints
        'ns': '30em',   // 480px - "not small"
        'l': '60em',    // 960px - "large"
      },
      fontFamily: {
        'athelas': ['Athelas', 'Georgia', 'serif'],
        'avenir': ['avenir next', 'avenir', 'sans-serif'],
        'baskerville': ['Baskerville', 'serif'],
      },
      maxWidth: {
        'measure': '30em',
        '6-5': '40rem',  // original content width (640px), used by tw-max-w-6-5
        '7': '44rem',    // 704px - between 6-5 and 3xl
      },
      // size only, no bundled line-height
      fontSize: {
        'xs': '.75rem', 'sm': '.875rem', 'base': '1rem', 'lg': '1.125rem', 'xl': '1.25rem',
        '2xl': '1.5rem', '3xl': '1.875rem', '4xl': '2.25rem', '5xl': '3rem', '6xl': '3.75rem',
      },
      boxShadow: {
        '4': '2px 2px 8px 0px rgba(0, 0, 0, 0.2)',
        '5': '4px 4px 8px 0px rgba(0, 0, 0, 0.2)',
      },
      divideWidth: {
        '2': '2px',
        '4': '4px',
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/typography'),
  ],
}
