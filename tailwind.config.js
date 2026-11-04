/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: '#F7F2EA',
        graphite: '#1F1B16',
        terracotta: '#C56A4A',
        gold: '#C9A227',
        forest: '#2C4A3E',
        bordeaux: '#6E2638',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        serif: ['"Playfair Display"', 'serif'],
        cormorant: ['"Cormorant Garamond"', 'serif'],
        montserrat: ['Montserrat', 'sans-serif'],
        caveat: ['Caveat', 'cursive'],
        marck: ['"Marck Script"', 'cursive'],
        badscript: ['"Bad Script"', 'cursive'],
        neucha: ['Neucha', 'cursive'],
      },
    },
  },
  plugins: [],
};
