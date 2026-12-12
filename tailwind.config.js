/**
 * Design tokens for the 420px lesson card.
 * Neutral chrome, teal only for pronunciation, so the card stays quiet next to other apps.
 *
 * @type {import('tailwindcss').Config}
 */
module.exports = {
  content: ['./src/renderer/index.html', './src/renderer/src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#1c1917',
        jyut: {
          DEFAULT: '#0f766e',
          deep: '#115e59',
        },
      },
      width: {
        popup: '420px',
      },
      boxShadow: {
        popup: '0 10px 24px rgba(28, 25, 23, 0.14), 0 1px 2px rgba(28, 25, 23, 0.06)',
      },
      fontFamily: {
        sans: [
          'Segoe UI',
          'Microsoft JhengHei UI',
          'Microsoft JhengHei',
          'PingFang HK',
          'Noto Sans CJK HK',
          'sans-serif',
        ],
      },
    },
  },
  plugins: [],
}
