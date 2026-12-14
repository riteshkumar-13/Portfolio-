import type { Config } from 'tailwindcss';

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        surface: {
          DEFAULT: 'rgb(var(--bg-surface) / <alpha-value>)',
          muted: 'rgb(var(--bg-muted) / <alpha-value>)',
          card: 'rgb(var(--bg-card) / <alpha-value>)',
        },
        ink: {
          DEFAULT: 'rgb(var(--text-primary) / <alpha-value>)',
          muted: 'rgb(var(--text-muted) / <alpha-value>)',
        },
        accent: {
          DEFAULT: 'rgb(var(--accent) / <alpha-value>)',
          violet: 'rgb(var(--accent-violet) / <alpha-value>)',
          cyan: 'rgb(var(--accent-cyan) / <alpha-value>)',
        },
        borderc: 'rgb(var(--border-color) / <alpha-value>)',
      },
      boxShadow: {
        soft: '0 10px 35px -14px rgba(2, 6, 23, 0.25)',
        glow: '0 0 0 1px rgba(99, 102, 241, 0.25), 0 18px 40px -15px rgba(59, 130, 246, 0.28)',
      },
    },
  },
  plugins: [],
} satisfies Config;
