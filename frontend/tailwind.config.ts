import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: 'class',
  content: [
    './app/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#4A148C',
          600: '#6A1B9A',
          700: '#7B1FA2',
        },
        accent: {
          DEFAULT: '#D500F9',
          600: '#AA00FF',
        }
      },
    },
  },
  plugins: [],
}
export default config


