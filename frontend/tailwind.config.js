/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        bank: {
          primary: '#0f172a',
          secondary: '#4f46e5',
          'accent-assigned': '#10b981',
          'accent-repair': '#f59e0b',
        },
      },
    },
  },
  plugins: [],
};
