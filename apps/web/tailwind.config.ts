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
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      colors: {
        canvas: 'var(--canvas)',
        surface: 'var(--solid)',
        'surface-glass': 'var(--glass)',
        foreground: 'var(--text)',
        muted: 'var(--muted)',
        primary: {
          DEFAULT: 'var(--primary)',
          foreground: 'var(--on-primary)',
        },
        border: 'var(--border)',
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
