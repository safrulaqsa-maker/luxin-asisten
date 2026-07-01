/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Primary brand color — refined violet, less saturated than before for a premium feel
        'luxin': {
          50:  '#f3f1ff',
          100: '#e9e5ff',
          200: '#d6cdff',
          300: '#b8a6ff',
          400: '#9575ff',
          500: '#7c4dff',
          600: '#6c2bf5',
          700: '#5c1fd6',
          800: '#4c1bad',
          900: '#3f1a8a',
          950: '#250f5c',
        },
        // Accent gold — the "lux" in Luxin, used sparingly for premium highlights
        'gold': {
          300: '#fde68a',
          400: '#fbd97a',
          500: '#f0b94d',
          600: '#d99a2b',
        },
        'aqua': {
          300: '#7dd8d3',
          400: '#4fc3bd',
          500: '#22a8a1',
        },
        'dark': {
          'bg':      '#08090f',
          'surface': '#0f1117',
          'card':    '#171a24',
          'elevated': '#1d2130',
          'border':  '#262a3a',
          'border-soft': '#1d2130',
          'muted':   '#71768a',
        }
      },
      fontFamily: {
        'display': ['var(--font-display)', 'system-ui', 'sans-serif'],
        'mono':    ['var(--font-mono)', 'Courier New', 'monospace'],
      },
      animation: {
        'gradient-shift':    'gradientShift 10s ease infinite',
        'float':             'float 7s ease-in-out infinite',
        'pulse-glow':        'pulseGlow 2.5s ease-in-out infinite',
        'shimmer':           'shimmer 2.2s linear infinite',
        'orbit':             'orbit 14s linear infinite',
        'orbit-reverse':     'orbit 20s linear infinite reverse',
        'slide-up':          'slideUp 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
        'slide-in-right':    'slideInRight 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
        'scale-in':          'scaleIn 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
        'fade-in':           'fadeIn 0.45s ease',
        'bounce-subtle':     'bounceSubtle 1.2s ease-in-out infinite',
        'breathe':           'breathe 4s ease-in-out infinite',
        'shine':             'shine 3s ease-in-out infinite',
      },
      keyframes: {
        gradientShift: {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%':       { backgroundPosition: '100% 50%' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':       { transform: 'translateY(-16px)' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 8px rgba(124,77,255,0.35)' },
          '50%':       { boxShadow: '0 0 28px rgba(124,77,255,0.7), 0 0 50px rgba(240,185,77,0.25)' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        orbit: {
          '0%':   { transform: 'rotate(0deg) translateX(80px) rotate(0deg)' },
          '100%': { transform: 'rotate(360deg) translateX(80px) rotate(-360deg)' },
        },
        slideUp: {
          '0%':   { transform: 'translateY(16px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideInRight: {
          '0%':   { transform: 'translateX(20px)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        scaleIn: {
          '0%':   { transform: 'scale(0.96)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        fadeIn: {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        bounceSubtle: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%':       { transform: 'translateY(-4px)' },
        },
        breathe: {
          '0%, 100%': { opacity: '0.6', transform: 'scale(1)' },
          '50%':       { opacity: '1', transform: 'scale(1.03)' },
        },
        shine: {
          '0%':   { backgroundPosition: '-150% 0' },
          '100%': { backgroundPosition: '250% 0' },
        },
      },
      backgroundImage: {
        'gradient-radial':  'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic':   'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
        'luxin-grid':       'linear-gradient(rgba(124,77,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(124,77,255,0.04) 1px, transparent 1px)',
        'luxin-gradient':   'linear-gradient(135deg, #7c4dff 0%, #6c2bf5 50%, #4fc3bd 100%)',
        'gold-shine':       'linear-gradient(110deg, transparent 30%, rgba(240,185,77,0.5) 50%, transparent 70%)',
      },
      backgroundSize: {
        'luxin-grid': '56px 56px',
      },
      boxShadow: {
        'luxin-glow':    '0 0 24px rgba(124,77,255,0.45), 0 0 48px rgba(124,77,255,0.2)',
        'gold-glow':     '0 0 20px rgba(240,185,77,0.4), 0 0 40px rgba(240,185,77,0.15)',
        'aqua-glow':     '0 0 20px rgba(79,195,189,0.4), 0 0 40px rgba(79,195,189,0.15)',
        'glass':         '0 8px 32px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.06)',
        'card-hover':    '0 24px 60px -12px rgba(124,77,255,0.35)',
        'elevated':      '0 1px 2px rgba(0,0,0,0.3), 0 8px 24px rgba(0,0,0,0.35)',
      },
      backdropBlur: {
        'xs': '2px',
      },
      borderRadius: {
        'xl2': '1.125rem',
      },
    },
  },
  plugins: [],
}
