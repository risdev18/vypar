/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        // Retail POS (Image 1 - KASSO style)
        pos: {
          coral: '#F25533',
          'coral-hover': '#DF4625',
          dark: '#141414',
          surface: '#F4F4F6',
        },
        // Owner Dashboard (Image 2 - Warm Sage style)
        sage: {
          canvas: '#EEEDE8',
          card: '#FFFFFF',
          deep: '#4F6D5F',
          mid: '#648374',
          soft: '#E4ECE7',
          ink: '#1A1C1A',
        },
        // Invoice / Receipt (Image 4 - Indigo + Aqua style)
        invoice: {
          indigo: '#4227A8',
          aqua: '#CFF4F8',
        },
      },
      boxShadow: {
        soft: '0 8px 30px rgba(20, 20, 20, 0.05)',
        card: '0 2px 12px rgba(20, 20, 20, 0.04)',
        float: '0 12px 32px rgba(20, 20, 20, 0.08)',
      },
    },
  },
  plugins: [],
};
