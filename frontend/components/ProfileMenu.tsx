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

  useEffect(() => {
    const session = localStorage.getItem('civicassist.session');
    setIsLoggedIn(!!session);
  }, []);

  // Calculate position when opening menu
  useEffect(() => {
    if (showMenu && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setMenuCoords({
        top: rect.bottom + 8, // 8px below button
        right: window.innerWidth - rect.right, // align with right edge of button
      });
    }
  }, [showMenu]);

  // Close menu on outside click or scroll
  useEffect(() => {
    const handleOutsideInteraction = (e: MouseEvent | Event) => {
      if (
        showMenu &&
        menuRef.current &&
        !menuRef.current.contains(e.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(e.target as Node)
      ) {
        setShowMenu(false);
      }
    };

    if (showMenu) {
      document.addEventListener('mousedown', handleOutsideInteraction);
      window.addEventListener('scroll', handleOutsideInteraction, true);
      window.addEventListener('resize', handleOutsideInteraction);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutsideInteraction);
      window.removeEventListener('scroll', handleOutsideInteraction, true);
      window.removeEventListener('resize', handleOutsideInteraction);
    };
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

  const dropdownContent = showMenu ? (
    <div
      ref={menuRef}
      className="fixed bg-surfaceContainerLowest border border-outlineGhost rounded-xl p-2 shadow-[0_10px_40px_rgba(0,0,0,0.6)] min-w-[180px]"
      style={{
        zIndex: 999999,
        top: `${menuCoords.top}px`,
        right: `${menuCoords.right}px`,
      }}
    >
      <a
        href="/profile"
        className="block px-4 py-3 rounded-lg text-sm font-body text-onSurface hover:bg-surfaceContainerHigh transition-colors cursor-pointer"
        onClick={() => setShowMenu(false)}
      >
        👤 Profile
      </a>
      <button
        onClick={handleLogout}
        className="w-full text-left px-4 py-3 rounded-lg text-sm font-body text-error hover:bg-surfaceContainerHigh transition-colors cursor-pointer"
      >
        🚪 Log Out
      </button>
    </div>
  ) : null;

  return (
    <div className="relative">
      <button
        ref={buttonRef}
        onClick={() => setShowMenu(!showMenu)}
        className="w-9 h-9 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-primary text-sm font-bold font-body hover:bg-primary/30 transition-colors cursor-pointer"
      >
        U
      </button>
      
      {/* Render dropdown through Portal directly to document.body */}
      {typeof window !== 'undefined' && createPortal(dropdownContent, document.body)}
    </div>
  );
}
