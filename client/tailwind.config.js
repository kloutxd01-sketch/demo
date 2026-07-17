/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class', // we will use class-based dark theme, but default to dark
  theme: {
    extend: {
      colors: {
        darkBg: '#0b0f19',
        darkCard: '#151c2c',
        glassBg: 'rgba(21, 28, 44, 0.65)',
        glassBorder: 'rgba(255, 255, 255, 0.08)',
        accentCyan: '#00f2fe',
        accentViolet: '#4facfe',
        accentPink: '#f857a6',
        accentOrange: '#ff5858',
      },
      backdropBlur: {
        xs: '2px',
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 20px rgba(0, 242, 254, 0.15)',
        glowPurple: '0 0 20px rgba(79, 172, 254, 0.15)',
      }
    },
  },
  plugins: [],
}
