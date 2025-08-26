/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'bank-blue': 'hsl(218.8 100% 57.8%)',
        'bank-success': 'hsl(159.8 100% 20.2%)',
        'bank-warning': 'hsl(30.3 97.2% 44.5%)',
        'bank-error': 'hsl(0 84.2% 60.2%)',
      }
    },
  },
  plugins: [],
}