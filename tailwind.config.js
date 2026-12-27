/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#fafaf8',
        card: '#ffffff',
        line: '#dfe3e8',
        ink: '#14181f',
        muted: '#525d6e',
        mastered: {
          DEFAULT: '#15803d',
          bg: '#eefaf2',
        },
        fragile: {
          DEFAULT: '#b45309',
          bg: '#fef7e6',
        },
        gap: {
          DEFAULT: '#b91c1c',
          bg: '#fef2f2',
        },
        blocked: {
          DEFAULT: '#64748b',
          bg: '#f1f5f9',
        },
        untested: {
          DEFAULT: '#94a3b8',
          bg: '#ffffff',
        },
      },
      fontFamily: {
        serif: ['Georgia', '"Times New Roman"', 'serif'],
        sans: [
          'system-ui',
          '-apple-system',
          '"Segoe UI"',
          'Roboto',
          '"Helvetica Neue"',
          'Arial',
          'sans-serif',
        ],
        mono: [
          'ui-monospace',
          'SFMono-Regular',
          'Menlo',
          'Monaco',
          'Consolas',
          '"Liberation Mono"',
          'monospace',
        ],
      },
    },
  },
  plugins: [],
};
