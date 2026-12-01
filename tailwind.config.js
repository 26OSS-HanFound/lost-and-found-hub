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
        // 메인 색 #01518e (700)
        brand: {
          50: '#f2f6f9',
          100: '#e3ecf3',
          200: '#c2d5e4',
          300: '#8fb2cd',
          400: '#578cb4',
          500: '#2c6fa1',
          600: '#135d96',
          700: '#01518e',
          800: '#024072',
          900: '#023157',
          950: '#03223e',
        },
        status: {
          lost: '#01518e',
          spotted: '#2c6fa1',
          found: '#2c6fa1',
          matched: '#2c6fa1',
          verified: '#2c6fa1',
          handover: '#2c6fa1',
          returned: '#64748b',
        }
      },
      fontFamily: {
        sans: ['Pretendard Variable', 'Pretendard', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.08)',
        'glass-dark': '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
        'glow': '0 0 0 3px rgba(1, 81, 142, 0.15)',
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
