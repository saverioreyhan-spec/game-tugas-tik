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
        'editor-bg': '#1a1a1a',
        'editor-panel': '#2a2a2a',
        'editor-border': '#3a3a3a',
      }
    },
  },
  plugins: [],
}
