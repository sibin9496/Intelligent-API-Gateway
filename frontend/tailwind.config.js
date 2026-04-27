/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // Premium Light Theme — Modern SaaS Palette
        primary:    "#5b4bdb",      // Deep Indigo
        'primary-light': "#ede9fe", // Indigo 100
        secondary:  "#06b6d4",      // Cyan
        'secondary-light': "#cffafe",
        accent:     "#f97316",      // Orange
        success:    "#10b981",      // Emerald
        warning:    "#f59e0b",      // Amber
        danger:     "#ef4444",      // Red
        background: "#f8fafc",
        card:       "#ffffff",
        'light-50':  "#f9fafb",
        'light-100': "#f3f4f6",
        'light-200': "#e5e7eb",
        'light-300': "#d1d5db",
        'light-400': "#9ca3af",
        'text-primary':   "#0f172a",
        'text-secondary': "#64748b",
        'text-muted':     "#94a3b8",
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        jakarta: ['Inter', 'sans-serif'], 
      },

      boxShadow: {
        'soft':    '0 1px 3px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.06)',
        'card':    '0 4px 6px -1px rgba(91,75,219,0.06), 0 2px 4px -1px rgba(0,0,0,0.04)',
        'card-hover':'0 20px 40px -8px rgba(91,75,219,0.15), 0 8px 16px -4px rgba(0,0,0,0.06)',
        'glow':    '0 0 20px rgba(91,75,219,0.25)',
        'glow-sm': '0 0 10px rgba(91,75,219,0.15)',
        'button':  '0 4px 14px rgba(91,75,219,0.35)',
        'button-cyan':'0 4px 14px rgba(6,182,212,0.35)',
        'xl':      '0 20px 25px -5px rgba(0,0,0,0.08), 0 10px 10px -5px rgba(0,0,0,0.04)',
        '2xl':     '0 25px 50px -12px rgba(0,0,0,0.1)',
        'inner-sm':'inset 0 1px 3px rgba(0,0,0,0.06)',
        // ── Premium shadow used in .premium-card ──────────────────
        'premium': '0 20px 25px -5px rgb(0 0 0 / 0.05), 0 8px 10px -6px rgb(0 0 0 / 0.05)',
      },
      borderRadius: {
        'sm':  '0.375rem',
        'md':  '0.5rem',
        'lg':  '0.75rem',
        'xl':  '1rem',
        '2xl': '1.25rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      backgroundImage: {
        'gradient-indigo': 'linear-gradient(135deg, #5b4bdb 0%, #7c3aed 50%, #06b6d4 100%)',
        'gradient-soft':   'linear-gradient(135deg, #f8fafc 0%, #ede9fe 100%)',
        'gradient-card':   'linear-gradient(145deg, #ffffff 0%, #f5f3ff 100%)',
        'gradient-hero':   'linear-gradient(135deg, #f0f4ff 0%, #faf5ff 50%, #ecfeff 100%)',
      },
      animation: {
        'fade-in':    'fadeIn 0.5s ease-out both',
        'slide-up':   'slideUp 0.5s ease-out both',
        'slide-in-right': 'slideInRight 0.5s ease-out both',
        'float':      'float 3s ease-in-out infinite',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'spin-slow':  'spin 8s linear infinite',
        'bounce-sm':  'bounceSm 1s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%':   { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideInRight: {
          '0%':   { opacity: '0', transform: 'translateX(24px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':      { transform: 'translateY(-10px)' },
        },
        bounceSm: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%':      { transform: 'translateY(-4px)' },
        },
      },
      transitionTimingFunction: {
        'spring': 'cubic-bezier(0.175, 0.885, 0.32, 1.275)',
      },
      spacing: {
        '0.5':  '0.125rem',
        '1.5':  '0.375rem',
        '2.5':  '0.625rem',
        '3.5':  '0.875rem',
        '4.5':  '1.125rem',
        '18':   '4.5rem',
        '22':   '5.5rem',
        '26':   '6.5rem',
        '30':   '7.5rem',
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
}