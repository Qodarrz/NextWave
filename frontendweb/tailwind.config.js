/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // ✅ Tambahin font Outfit biar semua "font-sans" pakai Outfit duluan
      fontFamily: {
        sans: ['Outfit', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },

      // ✅ Custom breakpoint tetap kamu punya
      screens: {
        '1285': '1285px',
      },
    },
  },
  plugins: [],
}
