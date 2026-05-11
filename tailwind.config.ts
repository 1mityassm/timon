import type { Config } from 'tailwindcss';

export default {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: { primary: '#FBEFD9', surface: '#F4DDB0', elevated: '#E9C485' },
        text: { primary: '#2A180A', secondary: '#6B3E1F', tertiary: '#9C7144' },
        accent: {
          sun: '#E07A2C',
          coral: '#D94F3C',
          saffron: '#F2B441',
          clay: '#A6492B',
          jade: '#4F6B3A',
        },
      },
      fontFamily: {
        display: ['var(--font-display-loaded)', 'system-ui', 'serif'],
        body: ['var(--font-body-loaded)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono-loaded)', 'monospace'],
      },
      animation: {
        'dust-drift': 'dust-drift 9s ease-in-out infinite',
        'heat-shimmer': 'heat-shimmer 8s ease-in-out infinite',
        'sun-pulse': 'sun-pulse 5s ease-in-out infinite',
        'sun-spin': 'sun-spin 60s linear infinite',
        'pulse-dot': 'pulse-dot 1.4s ease-in-out infinite',
        'spin-slow': 'spin-slow 12s linear infinite',
      },
    },
  },
  plugins: [],
} satisfies Config;
