export default {content: [
  './index.html',
  './src/**/*.{js,ts,jsx,tsx}',
  './create-order-ui/src/**/*.{js,ts,jsx,tsx}'
],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#1A263B',
          light: '#25354C',
        },
        accent: {
          green: '#3BAF7A',
          orange: '#FF8A3D',
        },
        neutral: {
          gray: '#7A8899',
          light: '#F5F7FA',
          dark: '#0F1828',
        },
        state: {
          success: '#3BAF7A',
          warning: '#FF8A3D',
          error: '#E85050',
          info: '#2D9CDB',
        }
      },
      fontFamily: {
        'poppins': ['Poppins', 'sans-serif'],
        'inter': ['Inter', 'sans-serif'],
      },
      boxShadow: {
        'card': '0 4px 6px rgba(0, 0, 0, 0.05)',
        'elevated': '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      }
    },
  },
}