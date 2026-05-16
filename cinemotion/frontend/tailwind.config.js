/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: { DEFAULT: '#08090b', 2: '#0e0f13', 3: '#13141a', 4: '#1a1b23' },
        accent: { DEFAULT: '#e8c547', orange: '#ff6b35', purple: '#7c5af5' },
        border: { DEFAULT: '#ffffff12', 2: '#ffffff20', 3: '#ffffff35' }
      },
      fontFamily: {
        syne: ['Syne', 'sans-serif'],
        mono: ['DM Mono', 'monospace'],
        serif: ['Instrument Serif', 'serif']
      },
      animation: {
        shimmer: 'shimmer 2s infinite',
        'pulse-dot': 'pulse-dot 1.5s infinite',
        'float': 'float 6s ease-in-out infinite'
      },
      keyframes: {
        shimmer: { '0%': { transform: 'translateX(-100%)' }, '100%': { transform: 'translateX(200%)' } },
        'pulse-dot': { '0%,100%': { opacity: 1, transform: 'scale(1)' }, '50%': { opacity: 0.5, transform: 'scale(1.3)' } },
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-10px)' } }
      }
    }
  },
  plugins: []
}
