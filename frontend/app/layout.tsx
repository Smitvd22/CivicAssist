import './globals.css';
import React from 'react';
import type { Metadata } from 'next';
import { Space_Grotesk, Manrope } from 'next/font/google';
import ProfileMenu from '../components/ProfileMenu';
import ThemeToggle from '../components/ThemeToggle';
import Image from 'next/image';
import Link from 'next/link';
import ExploreLink from '../components/ExploreLink';

const spaceGrotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-space-grotesk' });
const manrope = Manrope({ subsets: ['latin'], variable: '--font-manrope' });

export const metadata: Metadata = {
  title: 'CivicAssist — Smart Government Scheme Finder',
  description: 'Discover government schemes you are eligible for. Powered by intelligent matching.',
  icons: {
    icon: '/CivicAssistLogo.png',
    shortcut: '/CivicAssistLogo.png',
    apple: '/CivicAssistLogo.png'
  }
};


export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${manrope.variable}`}>
      <body className="bg-surface text-onSurface font-body min-h-screen relative">
        {/* Simple gradient glow — no animation */}
        <div className="fixed top-0 right-0 w-[600px] h-[600px] rounded-full blur-[200px] pointer-events-none z-0"
          style={{ background: 'radial-gradient(circle, var(--color-primary) 0%, transparent 70%)', opacity: 'var(--glow-opacity)' }}
        />
        <div className="fixed bottom-0 left-0 w-[500px] h-[500px] rounded-full blur-[200px] pointer-events-none z-0"
          style={{ background: 'radial-gradient(circle, var(--color-secondary) 0%, transparent 70%)', opacity: 'var(--glow-opacity)' }}
        />

        {/* ═══ Header ═══ */}
        <header className="sticky top-0 z-40 bg-surface/80 backdrop-blur-xl border-b border-outlineGhost">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3 lg:px-10">
            <Link href="/" className="flex items-center gap-2.5 group">
              <Image src="/CivicAssistLogo.png" alt="CivicAssist logo" width={32} height={32} className="rounded-lg object-cover" priority />
              <span className="font-display text-lg font-bold tracking-tight">CivicAssist</span>
            </Link>

            <nav className="flex items-center gap-1 text-sm">
              <Link href="/" className="hidden sm:inline-flex px-3 py-1.5 nav-link nav-link-active">Home</Link>
              <ExploreLink className="hidden sm:inline-flex px-3 py-1.5 nav-link" />
              <Link href="/applied" className="hidden sm:inline-flex px-3 py-1.5 nav-link">Applied</Link>

              <div className="flex items-center gap-2 ml-4">
                <ThemeToggle />
                <ProfileMenu />
              </div>
            </nav>
          </div>
        </header>

        {/* ═══ Main ═══ */}
        <main className="mx-auto max-w-7xl px-6 pb-20 pt-8 lg:px-10 relative z-10">
          {children}
        </main>

        {/* ═══ Footer ═══ */}
        <footer className="relative z-10 border-t border-outlineGhost bg-surfaceContainer/50">
          <div className="mx-auto max-w-7xl px-6 py-10 lg:px-10">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <span className="text-xs text-onSurfaceVariant">
                © 2024 CivicAssist. All rights reserved.
              </span>
              <div className="flex items-center gap-6 text-xs text-onSurfaceVariant">
                <a href="#" className="hover:text-primary transition-colors">Privacy Policy</a>
                <a href="#" className="hover:text-primary transition-colors">Terms of Service</a>
                <a href="#" className="hover:text-primary transition-colors">Contact Support</a>
              </div>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
