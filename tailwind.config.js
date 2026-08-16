/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'bg-base': '#08090c',
        'surface-retro': '#0f1218',
        'surface-card': '#161c26',
        'accent-sev1': '#ef4444',
        'accent-amber': '#f59e0b',
        'accent-cyan': '#06b6d4',
        'accent-emerald': '#10b981',
        'border-retro': '#232d3e',
      },
    },
  },
  plugins: [],
}
