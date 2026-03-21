import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{js,ts,jsx,tsx}', './components/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        background: 'var(--color-surface)',
        error: 'var(--color-error)',
        errorContainer: 'var(--color-error-container)',
        inverseOnSurface: 'var(--color-inverse-on-surface)',
        inversePrimary: 'var(--color-inverse-primary)',
        inverseSurface: 'var(--color-inverse-surface)',
        onBackground: 'var(--color-on-surface)',
        onError: '#690005',
        onErrorContainer: '#ffdad6',
        onPrimary: 'var(--color-on-primary)',
        onPrimaryContainer: 'var(--color-on-primary-container)',
        onPrimaryFixed: '#001f25',
        onPrimaryFixedVariant: '#004e59',
        onSecondary: '#263238',
        onSecondaryContainer: '#aab7bf',
        onSecondaryFixed: '#111d23',
        onSecondaryFixedVariant: '#3c494f',
        onSurface: 'var(--color-on-surface)',
        onSurfaceVariant: 'var(--color-on-surface-variant)',
        onTertiary: '#1f3436',
        onTertiaryContainer: '#869c9e',
        onTertiaryFixed: '#091f21',
        onTertiaryFixedVariant: '#364a4d',
        outline: 'var(--color-outline)',
        outlineVariant: 'var(--color-outline-variant)',
        outlineGhost: 'var(--color-outline-ghost)',
        primary: 'var(--color-primary)',
        primaryContainer: 'var(--color-primary-container)',
        primaryFixed: '#a1efff',
        primaryFixedDim: '#44d8f1',
        secondary: 'var(--color-secondary)',
        secondaryContainer: 'var(--color-secondary-container)',
        secondaryFixed: '#d7e4ec',
        secondaryFixedDim: '#bbc8d0',
        surface: 'var(--color-surface)',
        surfaceBright: 'var(--color-surface-bright)',
        surfaceContainer: 'var(--color-surface-container)',
        surfaceContainerHigh: 'var(--color-surface-container-high)',
        surfaceContainerHighest: 'var(--color-surface-container-highest)',
        surfaceContainerLow: 'var(--color-surface-container-low)',
        surfaceContainerLowest: 'var(--color-surface-container-lowest)',
        surfaceDim: 'var(--color-surface)',
        surfaceTint: 'var(--color-primary)',
        surfaceVariant: 'var(--color-surface-variant)',
        tertiary: '#b4cbce',
        tertiaryContainer: '#1f3336',
        tertiaryFixed: '#d0e7ea',
        tertiaryFixedDim: '#b4cbce',
        civicBlue: '#1F6FEB',
        civicGold: '#F4B942'
      },
      fontFamily: {
        display: ['var(--font-space-grotesk)', 'sans-serif'],
        body: ['var(--font-manrope)', 'sans-serif'],
      },
      spacing: {
        '20': '7rem',
        '24': '8.5rem',
      }
    }
  },
  plugins: []
};

export default config;
