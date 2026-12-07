import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        pastelPink: 'var(--mcw-pastel-pink)',
        softCyan: 'var(--mcw-soft-cyan)',
        lightPink: 'var(--mcw-light-pink)',
        neonPink: 'var(--mcw-neon-pink)',
        neonPinkStrong: 'var(--mcw-neon-pink-strong)',
        neonPinkText: 'var(--mcw-neon-pink-text)',
        charcoal: 'var(--mcw-charcoal)',
        lightGrey: 'var(--mcw-light-grey)',
        surfaceWhite: 'var(--mcw-white)',
      },
      fontFamily: {
        display: ['Poppins', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 8px 24px -6px rgba(21, 21, 26, 0.08)',
        cardHover: '0 14px 32px -8px rgba(21, 21, 26, 0.14)',
        glowPink: '0 0 24px rgba(233, 77, 155, 0.28)',
      },
      borderRadius: {
        xl: '1rem',
        '2xl': '1.25rem',
      },
    },
  },
  plugins: [],
} satisfies Config;
