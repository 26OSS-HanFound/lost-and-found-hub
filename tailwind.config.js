/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // 한동 네이비 (메인 색은 700)
        brand: {
          50: '#f2f5fa',
          100: '#e3e9f3',
          200: '#c5d2e6',
          300: '#9ab0d2',
          400: '#6886b8',
          500: '#3f619c',
          600: '#2b4c85',
          700: '#1f3b6e',
          800: '#172d55',
          900: '#10203f',
          950: '#0a1529',
        },
        status: {
          lost: '#1f3b6e',
          spotted: '#3f619c',
          found: '#3f619c',
          matched: '#3f619c',
          verified: '#3f619c',
          handover: '#3f619c',
          returned: '#64748b',
        }
      },
      fontFamily: {
        sans: ['Pretendard Variable', 'Pretendard', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.08)',
        'glass-dark': '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
        'glow': '0 0 0 3px rgba(31, 59, 110, 0.15)',
      },
      animation: {
        'pulse-subtle': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'bounce-slow': 'bounce 2s infinite',
        'fade-in': 'fadeIn 0.3s ease-out forwards',
        'slide-up': 'slideUp 0.3s ease-out forwards',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        }
      }
    },
  },
  plugins: [],
}
