/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: 'rgb(var(--hb-primary-rgb) / <alpha-value>)',
        secondary: 'rgb(var(--hb-secondary-rgb) / <alpha-value>)',
        surface: 'rgb(var(--hb-surface-rgb) / <alpha-value>)',
        accent: 'rgb(var(--hb-accent-rgb) / <alpha-value>)',
      },
      fontFamily: {
        sans: ['"IBM Plex Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
    },
  },
  plugins: [],
};
