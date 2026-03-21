'use client';

import { useState, useEffect } from 'react';
import AuthModal from './AuthModal';

export default function ProfileMenu() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [showAuth, setShowAuth] = useState(false);

  useEffect(() => {
    const session = localStorage.getItem('civicassist.session');
    setIsLoggedIn(!!session);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('civicassist.session');
    localStorage.removeItem('pendingSignupEmail');
    setIsLoggedIn(false);
    setShowMenu(false);
    window.location.href = '/';
  };

  if (!isLoggedIn) {
    return (
      <>
        <button
          onClick={() => setShowAuth(true)}
          className="bg-gradient-to-br from-primary to-primaryContainer text-onPrimary rounded-full px-5 py-2 font-body font-semibold text-xs transition-all shadow-[0_4px_20px_rgba(68,216,241,0.15)] hover:-translate-y-0.5 hover:shadow-[0_6px_24px_rgba(68,216,241,0.25)]"
        >
          Sign In
        </button>
        <AuthModal isOpen={showAuth} onClose={() => setShowAuth(false)} />
      </>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={() => setShowMenu(!showMenu)}
        className="w-8 h-8 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-primary text-sm font-bold font-body hover:bg-primary/30 transition-colors"
      >
        U
      </button>
      {showMenu && (
        <div className="absolute right-0 top-10 bg-surfaceContainer border border-outlineGhost rounded-xl p-2 shadow-[0_10px_40px_rgba(0,0,0,0.3)] min-w-[160px] z-50">
          <a href="/profile" className="block px-4 py-2.5 rounded-lg text-sm font-body text-onSurface hover:bg-white/5 transition-colors">
            Profile
          </a>
          <button
            onClick={handleLogout}
            className="w-full text-left px-4 py-2.5 rounded-lg text-sm font-body text-error hover:bg-white/5 transition-colors"
          >
            Log Out
          </button>
        </div>
      )}
    </div>
  );
}
