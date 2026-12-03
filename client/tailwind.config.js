/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        royal: {
          DEFAULT: '#1B56A5',
          dark: '#144382',
          light: '#2A6BC4',
        },
        accent: {
          DEFAULT: '#FFC400',
          dark: '#E0AC00',
          light: '#FFD54F',
        },
        sky: {
          campus: '#A9E0F7',
        },
        lightblue: {
          campus: '#D8F0FA',
        },
        navy: {
          DEFAULT: '#172B45',
          muted: '#42526E',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
