'use client';

import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import AuthModal from './AuthModal';

export default function ProfileMenu() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [menuCoords, setMenuCoords] = useState({ top: 0, right: 0 });

  useEffect(() => { setIsLoggedIn(!!localStorage.getItem('civicassist.session')); }, []);

  useEffect(() => {
    if (showMenu && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setMenuCoords({ top: rect.bottom + 8, right: window.innerWidth - rect.right });
    }
  }, [showMenu]);

  useEffect(() => {
    const handleOut = (e: MouseEvent | Event) => {
      if (showMenu && menuRef.current && !menuRef.current.contains(e.target as Node) && buttonRef.current && !buttonRef.current.contains(e.target as Node)) setShowMenu(false);
    };
    if (showMenu) { document.addEventListener('mousedown', handleOut); window.addEventListener('scroll', handleOut, true); }
    return () => { document.removeEventListener('mousedown', handleOut); window.removeEventListener('scroll', handleOut, true); };
  }, [showMenu]);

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
        <button onClick={() => setShowAuth(true)} className="btn-primary !py-2 !px-5 !text-xs">Sign Up</button>
        <AuthModal isOpen={showAuth} onClose={() => setShowAuth(false)} />
      </>
    );
  }

  const dropdown = showMenu ? (
    <div ref={menuRef} className="fixed bg-surfaceContainerLowest border border-outlineGhost rounded-xl p-1.5 shadow-lg min-w-[180px] animate-scale-in" style={{ zIndex: 999999, top: `${menuCoords.top}px`, right: `${menuCoords.right}px` }}>
      <a href="/profile" className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-body text-onSurface hover:bg-surfaceContainerHigh transition-colors" onClick={() => setShowMenu(false)}>
        <svg className="w-4 h-4 text-onSurfaceVariant" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
        Profile
      </a>
      <button onClick={handleLogout} className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-body text-error hover:bg-errorContainer/30 transition-colors cursor-pointer">
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
        Log Out
      </button>
    </div>
  ) : null;

  return (
    <div className="relative">
      <button ref={buttonRef} onClick={() => setShowMenu(!showMenu)} className="w-9 h-9 rounded-full bg-primary/15 border border-primary/20 flex items-center justify-center text-primary text-xs font-bold font-body hover:bg-primary/20 transition-colors cursor-pointer">U</button>
      {typeof window !== 'undefined' && createPortal(dropdown, document.body)}
    </div>
  );
}
