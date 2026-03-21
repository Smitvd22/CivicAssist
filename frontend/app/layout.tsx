import './globals.css';
import React from 'react';
import type { Metadata } from 'next';
import { Space_Grotesk, Manrope } from 'next/font/google';
import ProfileMenu from '../components/ProfileMenu';

const spaceGrotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-space-grotesk' });
const manrope = Manrope({ subsets: ['latin'], variable: '--font-manrope' });

export const metadata: Metadata = {
  title: 'Sovereign Intel - Eligibility Matcher',
  description: 'Intelligent protocol analysis platform'
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${manrope.variable}`}>
      <body className="bg-surface text-onSurface font-body min-h-screen relative overflow-x-hidden">
        <div className="absolute top-[-5%] right-[5%] w-[700px] h-[700px] rounded-full bg-[radial-gradient(circle,theme(colors.primary)_0%,transparent_70%)] blur-[120px] opacity-15 mix-blend-screen pointer-events-none z-0"></div>
        <div className="absolute bottom-[-10%] left-[-5%] w-[900px] h-[900px] rounded-full bg-[radial-gradient(circle,theme(colors.secondary)_0%,transparent_70%)] blur-[120px] opacity-15 mix-blend-screen pointer-events-none z-0"></div>
        
        <header className="border-b border-outlineGhost relative z-10 bg-transparent">
          <div className="mx-auto flex max-w-[1440px] items-center justify-between px-6 py-4 lg:px-[5%]">
            <span className="font-display text-xl font-bold tracking-tight text-onSurface">Sovereign Intel</span>
            <nav className="flex items-center gap-6 text-sm text-onSurfaceVariant">
              <span className="hidden sm:inline">Eligibility Matcher Protocol</span>
              <ProfileMenu />
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-[1440px] px-6 pb-24 pt-12 lg:px-[5%] relative z-10">
          {children}
        </main>
      </body>
    </html>
  );
}
