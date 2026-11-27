import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class', '[data-mode="dark"]'],
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './features/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        canvas: 'var(--canvas)',
        surface: 'var(--solid)',
        'surface-glass': 'var(--glass)',
        foreground: 'var(--text)',
        muted: 'var(--muted)',
        ink: 'var(--ink)',
        paper: 'var(--paper)',
        lime: 'var(--lime)',
        pink: 'var(--pink)',
        concrete: 'var(--concrete)',
        primary: {
          DEFAULT: 'var(--primary)',
          foreground: 'var(--on-primary)',
        },
        border: 'var(--border)',
        focus: 'var(--focus)',
        success: 'var(--success)',
        maybe: 'var(--maybe)',
        declined: 'var(--declined)',
      },
      borderRadius: {
        theme: 'var(--radius)',
      },
      backdropBlur: {
        glass: 'var(--blur)',
      },
    },
  },
  plugins: [],
};

export default config;
