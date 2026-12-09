export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['"Plus Jakarta Sans"', 'system-ui', 'Segoe UI', 'sans-serif'] },
      colors: {
        malam: { 900: '#0f1c24', 800: '#16262f', 700: '#1f3541', 600: '#2c4a5a' },
        lampu: { 50: '#fff8e1', 100: '#ffefb3', 400: '#f6b81a', 500: '#e8a200', 600: '#c98700' },
        daun: { 50: '#eef6f4', 100: '#d5e9e4', 600: '#1d6b62', 700: '#165750', 800: '#0f423d' },
      },
    },
  },
  plugins: [],
};
