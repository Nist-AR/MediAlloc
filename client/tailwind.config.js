/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50:  '#eff6ff',
          100: '#dbeafe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
        },
        surface: {
          900: '#fef8fa',
          800: '#ffffff',
          700: '#e8edf5',
          600: '#9db0c4',
        },
        slate: {
          100: '#111827',
          200: '#1f2937',
          300: '#374151',
          400: '#4b5563',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
      },
      animation: {
        pulse: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      backgroundImage: {
        'page-gradient': 'linear-gradient(150deg, #fff5f6 0%, #fffbfc 40%, #f9f5ff 75%, #f3effe 100%)',
      },
    },
  },
  plugins: [],
};
