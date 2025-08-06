import typography from '@tailwindcss/typography';

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'canvas-white': '#F9F9F7',
        'ink-gray': '#3D405B',
        'accent-sage': '#818AA3',
        'card-white': '#FFFFFF',
        'font-preview-bg': '#FAFAFA',
      },
      fontFamily: {
        'ui': ['Inter', 'system-ui', 'sans-serif'],
        'serif': ['Source Serif Pro', 'Noto Serif SC', 'serif'],
        'display': ['Inter', 'sans-serif'],
      },
      fontSize: {
        'hero': '36px',
        'display': '24px',
        'title': '20px',
        'body': '14px',
        'caption': '12px',
      },
      lineHeight: {
        'tight': '1.2',
        'normal': '1.5',
        'relaxed': '1.8',
      },
      spacing: {
        'xs': '8px',
        'sm': '16px',
        'md': '24px',
        'lg': '32px',
        'xl': '48px',
        '2xl': '64px',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-in-out',
        'slide-up': 'slideUp 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
      },
      keyframes: {
        fadeIn: {
          'from': { opacity: '0' },
          'to': { opacity: '1' },
        },
        slideUp: {
          'from': { 
            opacity: '0', 
            transform: 'translateY(20px)' 
          },
          'to': { 
            opacity: '1', 
            transform: 'translateY(0)' 
          },
        }
      }
    },
  },
  plugins: [
    typography,
  ],
}