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
        primary: {
          50: '#f0efff',
          100: '#e4e1ff',
          200: '#ccc6ff',
          300: '#a79cff',
          400: '#7b66ff', // Core Lavender-Periwinkle
          500: '#6447ff',
          600: '#5229ff',
          700: '#4115ff',
          800: '#340ee6',
          900: '#2b0db2',
        },
        slate: {
          950: '#090d16', // Custom deep blue/slate background for dark mode
        }
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
