/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // ── Kalakari-inspired warm light palette ──────────────────────
        // Warm cream backgrounds (replaces obsidian)
        ivory: {
          50:  '#FDFAF5',
          100: '#F5EDE0',   // main page background
          200: '#EDE1CE',   // slightly deeper sections
          300: '#DFD0B8',   // borders, dividers
        },
        // Terracotta accent (replaces amber as primary CTA color)
        terracotta: {
          400: '#D4674A',
          500: '#C1502E',   // primary accent — nav active, buttons, highlights
          600: '#A83E20',
        },
        // Warm gold for secondary italic highlights (hero "to global")
        amber: {
          300: '#DEB878',
          400: '#C49A3C',   // gold italic highlight
          500: '#B07D2A',
          600: '#8C6020',
        },
        // Sage for eco badges
        sage: {
          400: '#6B8C6E',
          500: '#4A7C59',
          600: '#3A6347',
        },
        // Deep navy/charcoal for text (replaces ivory-100 text on dark)
        obsidian: {
          800: '#2C3340',   // body text
          900: '#1C2B3A',   // headings
          950: '#111820',   // darkest (kept for any forced dark elements)
        },
        // Dark cinematic palette (landing page)
        charcoal: {
          DEFAULT: '#120C06',
          mid:     '#3A2E22',
        },
        saffron: {
          DEFAULT: '#E8820C',
          light:   '#F59E0B',
        },
        'gold-light': '#FBBF24',
        blush: '#F5E6D8',
        teal: '#2DD4BF',
        // Warm white card surface
        gold: {
          DEFAULT: '#C9963A',
          300: '#DEB878',
          400: '#C49A3C',
          500: '#B07D2A',
        },
      },
      fontFamily: {
        display: ['Playfair Display', 'Georgia', 'serif'],
        ui:      ['Inter', 'system-ui', 'sans-serif'],
        body:    ['Inter', 'system-ui', 'sans-serif'],
        kannada: ['Noto Sans Kannada', 'sans-serif'],
      },
      animation: {
        'float':       'float 6s ease-in-out infinite',
        'float-delay': 'float 6s ease-in-out 2s infinite',
        'glow':        'glow 2s ease-in-out infinite alternate',
        'shimmer':     'shimmer 2s linear infinite',
        'fade-up':     'fadeUp 0.6s ease-out forwards',
        'spin-slow':   'spin 8s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':      { transform: 'translateY(-20px)' },
        },
        glow: {
          '0%':   { boxShadow: '0 0 20px rgba(193, 80, 46, 0.2)' },
          '100%': { boxShadow: '0 0 40px rgba(193, 80, 46, 0.5)' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        fadeUp: {
          '0%':   { opacity: '0', transform: 'translateY(30px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      backgroundImage: {
        'warm-gradient': 'linear-gradient(135deg, #F5EDE0 0%, #EDE1CE 50%, #F5EDE0 100%)',
        'gold-gradient': 'linear-gradient(135deg, #C49A3C 0%, #B07D2A 100%)',
        'hero-radial':   'radial-gradient(ellipse at center, rgba(193,80,46,0.08) 0%, transparent 70%)',
        'card-gradient': 'linear-gradient(135deg, rgba(255,255,255,0.7) 0%, rgba(255,255,255,0.4) 100%)',
      },
    },
  },
  plugins: [],
}
