/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0fdf6',
          100: '#dbfceb',
          200: '#b8f7d8',
          300: '#7fedba',
          400: '#3fd896',
          500: '#17b87a',
          600: '#0d9962',
          700: '#0c7a50',
          800: '#0d6142',
          900: '#0c4f37',
          950: '#042c1f',
        },
        surface: {
          DEFAULT: '#ffffff',
          subtle: '#f7f8fa',
          muted: '#eef0f3',
          dark: '#0e1419',
          'dark-subtle': '#151c23',
          'dark-muted': '#1e2730',
        },
        ink: {
          DEFAULT: '#101418',
          soft: '#4b5563',
          faint: '#8a94a3',
          inverted: '#f3f5f7',
        },
      },
      fontFamily: {
        sans: ['"Inter"', '"Segoe UI"', 'system-ui', 'sans-serif'],
        display: ['"Lexend"', '"Inter"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        bubble: '0 1px 2px rgba(16, 20, 24, 0.08)',
        panel: '0 4px 24px rgba(16, 20, 24, 0.08)',
      },
      animation: {
        'pulse-fast': 'pulse 1.2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'slide-in': 'slide-in 0.2s ease-out',
        'fade-in': 'fade-in 0.15s ease-out',
        'typing-bounce': 'typing-bounce 1.3s ease-in-out infinite',
      },
      keyframes: {
        'slide-in': {
          '0%': { transform: 'translateY(6px)', opacity: 0 },
          '100%': { transform: 'translateY(0)', opacity: 1 },
        },
        'fade-in': {
          '0%': { opacity: 0 },
          '100%': { opacity: 1 },
        },
        'typing-bounce': {
          '0%, 60%, 100%': { transform: 'translateY(0)' },
          '30%': { transform: 'translateY(-4px)' },
        },
      },
    },
  },
  plugins: [],
}
