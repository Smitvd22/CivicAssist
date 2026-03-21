import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{js,ts,jsx,tsx}', './components/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        background: '#0b1326',
        error: '#ffb4ab',
        errorContainer: '#93000a',
        inverseOnSurface: '#283044',
        inversePrimary: '#006876',
        inverseSurface: '#dae2fd',
        onBackground: '#dae2fd',
        onError: '#690005',
        onErrorContainer: '#ffdad6',
        onPrimary: '#00363e',
        onPrimaryContainer: '#00a7bc',
        onPrimaryFixed: '#001f25',
        onPrimaryFixedVariant: '#004e59',
        onSecondary: '#263238',
        onSecondaryContainer: '#aab7bf',
        onSecondaryFixed: '#111d23',
        onSecondaryFixedVariant: '#3c494f',
        onSurface: '#dae2fd',
        onSurfaceVariant: '#c6c5d4',
        onTertiary: '#1f3436',
        onTertiaryContainer: '#869c9e',
        onTertiaryFixed: '#091f21',
        onTertiaryFixedVariant: '#364a4d',
        outline: '#908f9d',
        outlineVariant: 'rgba(69, 70, 82, 0.2)',
        outlineGhost: 'rgba(69, 70, 82, 0.15)',
        primary: '#44d8f1',
        primaryContainer: '#00353d',
        primaryFixed: '#a1efff',
        primaryFixedDim: '#44d8f1',
        secondary: '#bbc8d0',
        secondaryContainer: '#3c494f',
        secondaryFixed: '#d7e4ec',
        secondaryFixedDim: '#bbc8d0',
        surface: '#0b1326',
        surfaceBright: '#31394d',
        surfaceContainer: '#171f33',
        surfaceContainerHigh: '#222a3d',
        surfaceContainerHighest: 'rgba(45, 52, 73, 0.5)',
        surfaceContainerLow: '#131b2e',
        surfaceContainerLowest: '#060e20',
        surfaceDim: '#0b1326',
        surfaceTint: '#44d8f1',
        surfaceVariant: 'rgba(45, 52, 73, 0.4)',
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
