import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        pastelPink: 'rgb(var(--mcw-pastel-pink) / <alpha-value>)',
        softCyan: 'rgb(var(--mcw-soft-cyan) / <alpha-value>)',
        lightPink: 'rgb(var(--mcw-light-pink) / <alpha-value>)',
        neonPink: 'rgb(var(--mcw-neon-pink) / <alpha-value>)',
        neonPinkStrong: 'rgb(var(--mcw-neon-pink-strong) / <alpha-value>)',
        neonPinkText: 'rgb(var(--mcw-neon-pink-text) / <alpha-value>)',
        charcoal: 'rgb(var(--mcw-charcoal) / <alpha-value>)',
        mutedInk: 'rgb(var(--mcw-muted-ink) / <alpha-value>)',
        lightGrey: 'rgb(var(--mcw-light-grey) / <alpha-value>)',
        surfaceWhite: 'rgb(var(--mcw-white) / <alpha-value>)',
        obsidian: 'rgb(var(--mcw-obsidian) / <alpha-value>)',
        obsidianElevated: 'rgb(var(--mcw-obsidian-elevated) / <alpha-value>)',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(17, 18, 22, 0.04)',
        cardHover: '0 14px 32px -12px rgba(17, 18, 22, 0.14)',
        popover: '0 16px 40px -12px rgba(17, 18, 22, 0.18)',
        glowPink: '0 12px 28px -10px rgba(196, 41, 120, 0.32)',
      },
      borderRadius: {
        xl: '0.875rem',
        '2xl': '1.125rem',
      },
    },
  },
  plugins: [],
} satisfies Config;
