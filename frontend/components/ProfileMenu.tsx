'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

export default function ProfileMenu() {
  const [open, setOpen] = useState(false);
  const [hasSession, setHasSession] = useState(false);

  const toggleMenu = () => setOpen((prev) => !prev);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const raw = localStorage.getItem('civicassist.session');
    if (!raw) {
      setHasSession(false);
      return;
    }
    try {
      const parsed = JSON.parse(raw);
      setHasSession(Boolean(parsed?.session?.access_token || parsed?.access_token));
    } catch (error) {
      console.warn('Unable to parse session payload', error);
      setHasSession(false);
    }
  }, []);

  const handleLogout = () => {
    if (typeof window === 'undefined') return;
    localStorage.removeItem('civicassist.session');
    localStorage.removeItem('pendingSignupEmail');
    setHasSession(false);
    setOpen(false);
    window.location.href = '/';
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={toggleMenu}
        className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-sm font-semibold text-civicBlue shadow-sm"
      >
        CF
      </button>
      {open && hasSession && (
        <div className="absolute right-0 mt-2 w-48 rounded-xl border border-slate-200 bg-white p-2 text-slate-700 shadow-lg">
          <p className="px-3 py-2 text-xs uppercase tracking-wide text-slate-400">Account</p>
          <Link
            href="/profile"
            className="block rounded-lg px-3 py-2 text-sm hover:bg-slate-100"
            onClick={() => setOpen(false)}
          >
            View profile
          </Link>
          <Link
            href="/profile"
            className="block rounded-lg px-3 py-2 text-sm hover:bg-slate-100"
            onClick={() => setOpen(false)}
          >
            Edit profile
          </Link>
          <button
            type="button"
            className="mt-1 w-full rounded-lg px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50"
            onClick={handleLogout}
          >
            Log out
          </button>
        </div>
      )}
      {open && !hasSession && (
        <div className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-600 shadow-lg">
          <p>Please sign in to access profile options.</p>
        </div>
      )}
    </div>
  );
}
