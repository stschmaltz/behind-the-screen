const themes = require('./styles/themes');

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    // If you're using the /app directory (Next.js App Router), also add:
    // './app/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      animation: {
        fadeIn: 'fadeIn 0.5s ease-in-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: 0, transform: 'translateY(-10px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [require('daisyui')], // add daisyUI as a plugin
  daisyui: {
    themes: Object.entries(themes).map(([name, palette]) => ({
      [name]: palette,
    })),
    darkTheme: 'dark',
  },
  darkMode: 'class',
};
