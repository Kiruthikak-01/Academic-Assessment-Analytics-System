/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0f7ff',
          100: '#e0effe',
          200: '#bae0fd',
          300: '#7cc8fc',
          400: '#36affa',
          500: '#0c93eb',
          600: '#0074ca',
          700: '#015da7',
          800: '#064f8a',
          900: '#0b4272',
          950: '#072a4b',
        },
        academic: {
          navy: '#1e293b',
          blue: '#1d4ed8',
          slate: '#475569',
          light: '#f8fafc',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
