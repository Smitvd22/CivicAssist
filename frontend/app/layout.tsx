import './globals.css';
import React from 'react';
import type { Metadata } from 'next';
import { Space_Grotesk, Manrope } from 'next/font/google';
import ProfileMenu from '../components/ProfileMenu';
import ThemeToggle from '../components/ThemeToggle';
import Link from 'next/link';
import ExploreLink from '../components/ExploreLink';

const spaceGrotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-space-grotesk' });
const manrope = Manrope({ subsets: ['latin'], variable: '--font-manrope' });

export const metadata: Metadata = {
  title: 'CivicAssist — Smart Government Scheme Finder',
  description: 'Discover government schemes you are eligible for. Powered by intelligent matching.'
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${manrope.variable}`}>
      <body className="bg-surface text-onSurface font-body min-h-screen relative overflow-x-hidden">
        <div className="absolute top-[-5%] right-[5%] w-[700px] h-[700px] rounded-full bg-[radial-gradient(circle,theme(colors.primary)_0%,transparent_70%)] blur-[120px] mix-blend-screen pointer-events-none z-0" style={{ opacity: 'var(--glow-opacity)' }}></div>
        <div className="absolute bottom-[-10%] left-[-5%] w-[900px] h-[900px] rounded-full bg-[radial-gradient(circle,theme(colors.secondary)_0%,transparent_70%)] blur-[120px] mix-blend-screen pointer-events-none z-0" style={{ opacity: 'var(--glow-opacity)' }}></div>

        <header className="border-b border-outlineGhost relative z-10 bg-transparent">
          <div className="mx-auto flex max-w-[1440px] items-center justify-between px-6 py-4 lg:px-[5%]">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-primaryContainer flex items-center justify-center shadow-[0_0_16px_rgba(68,216,241,0.2)]">
                <span className="text-sm font-bold text-onPrimary">CA</span>
              </div>
              <span className="font-display text-xl font-bold tracking-tight text-onSurface group-hover:text-primary transition-colors">
                CivicAssist
              </span>
            </Link>
            <nav className="flex items-center gap-4 text-sm font-body text-onSurfaceVariant">
              <Link href="/" className="hidden sm:inline hover:text-primary transition-colors">Home</Link>
              <ExploreLink className="hidden sm:inline hover:text-primary transition-colors" />
              <Link href="/applied" className="hidden sm:inline hover:text-primary transition-colors">Applied</Link>
              <ThemeToggle />
              <ProfileMenu />
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-[1440px] px-6 pb-24 pt-12 lg:px-[5%] relative z-10">
          {children}
        </main>
        <footer className="border-t border-outlineGhost relative z-10">
          <div className="mx-auto max-w-[1440px] px-6 py-8 lg:px-[5%] flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="text-xs font-body text-onSurfaceVariant">© 2024 CivicAssist. All rights reserved.</span>
            <div className="flex gap-6 text-xs font-body text-onSurfaceVariant">
              <a href="#" className="hover:text-primary transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-primary transition-colors">Terms of Service</a>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
