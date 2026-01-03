/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: ['class', '[data-bs-theme="dark"]'],
  // Colors, borderRadius, boxShadow are now defined in @theme inline in index.css (Tailwind v4)
  // Only keep non-color theme extensions here
  theme: {
    extend: {
      fontFamily: {
        sans: ['Wix Madefor Text', 'sans-serif'],
        mono: [
          'SFMono-Regular',
          'Menlo',
          'Monaco',
          'Consolas',
          'Liberation Mono',
          'Courier New',
          'monospace',
        ],
      },
    },
  },
  plugins: [],
};

