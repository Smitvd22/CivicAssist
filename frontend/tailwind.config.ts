import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{js,ts,jsx,tsx}', './components/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        surface: 'var(--color-surface)',
        surfaceContainer: 'var(--color-surface-container)',
        surfaceContainerHigh: 'var(--color-surface-container-high)',
        surfaceContainerHighest: 'var(--color-surface-container-highest)',
        surfaceContainerLow: 'var(--color-surface-container-low)',
        surfaceContainerLowest: 'var(--color-surface-container-lowest)',
        surfaceVariant: 'var(--color-surface-variant)',
        surfaceBright: 'var(--color-surface-bright)',
        onSurface: 'var(--color-on-surface)',
        onSurfaceVariant: 'var(--color-on-surface-variant)',
        primary: 'var(--color-primary)',
        primaryContainer: 'var(--color-primary-container)',
        onPrimary: 'var(--color-on-primary)',
        onPrimaryContainer: 'var(--color-on-primary-container)',
        secondary: 'var(--color-secondary)',
        secondaryContainer: 'var(--color-secondary-container)',
        error: 'var(--color-error)',
        errorContainer: 'var(--color-error-container)',
        outline: 'var(--color-outline)',
        outlineVariant: 'var(--color-outline-variant)',
        outlineGhost: 'var(--color-outline-ghost)',
        inverseSurface: 'var(--color-inverse-surface)',
        inverseOnSurface: 'var(--color-inverse-on-surface)',
        inversePrimary: 'var(--color-inverse-primary)',
      },
      fontFamily: {
        display: ['var(--font-space-grotesk)', 'sans-serif'],
        body: ['var(--font-manrope)', 'sans-serif'],
      },
      animation: {
        'in': 'fadeIn 0.45s ease-out both',
        'slide-up': 'slideUp 0.35s ease-out both',
        'scale-in': 'scaleIn 0.3s ease-out both',
        'spin': 'spin 1s linear infinite',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.25rem',
        '4xl': '1.5rem',
      },
    }
  },
  plugins: []
};

export default config;
