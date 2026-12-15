/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ce: {
          primary: '#0A192F',
          accent: '#D4AF37',
        },
        we: {
          primary: '#1A0B0E',
          accent: '#E11D48',
        },
        empire: {
          primary: 'var(--empire-primary)',
          accent: 'var(--empire-accent)',
        },
      },
      fontFamily: {
        sans: ['"Noto Sans TC"', '"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
    },
  },
  plugins: [],
};
