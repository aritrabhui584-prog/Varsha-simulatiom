/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        canvas: '#0A0A0C',
        panel: '#121215',
        alabaster: '#F4F4F0',
        stone: {
          DEFAULT: '#9E9E98',
          muted: '#73736E',
          light: '#C4C4BD'
        },
        tactical: {
          emerald: '#22C55E',
          amber: '#F59E0B',
          vermilion: '#EF4444',
          teal: '#2DD4BF'
        },
        command: {
          bg: '#0A0A0C',
          card: '#121215',
          surface: '#18181D',
          border: 'rgba(244, 244, 240, 0.12)',
          accent: '#F4F4F0',
          danger: '#EF4444',
          warning: '#F59E0B',
          success: '#22C55E',
          text: '#F4F4F0',
          muted: '#9E9E98'
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '-apple-system', 'BlinkMacSystemFont', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace']
      }
    },
  },
  plugins: [],
}
