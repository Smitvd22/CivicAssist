import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'CivicAssist',
  description: 'Civic technology assistant for public schemes'
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-slate-50 text-slate-900`}>
        <header className="border-b bg-white">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
            <span className="text-xl font-semibold text-civicBlue">CivicAssist</span>
            <p className="text-sm text-slate-600">CivicTech intelligence workspace</p>
          </div>
        </header>
        <main className="mx-auto min-h-screen max-w-5xl px-6 pb-12">
          {children}
        </main>
      </body>
    </html>
  );
}
