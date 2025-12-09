module.exports = {
  darkMode: 'class', 
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f3f8ff',
          100: '#e6f0ff',
          200: '#bfdcff',
          300: '#99c7ff',
          400: '#4d9bff',
          500: '#1f7aff', 
          600: '#1366e6',
          700: '#0e4fb3',
          800: '#083680',
          900: '#041b40'
        },
        surface: {
          light: '#ffffff',
          muted: '#f3f4f6',
          dark: '#0b1220'
        }
      }
    }
  },
  plugins: [],
}