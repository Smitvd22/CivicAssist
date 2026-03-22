'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { loginUser, signupUser } from '../services/api';

interface AuthModalProps { isOpen: boolean; onClose: () => void; }

function AuthModalContent({ onClose }: { onClose: () => void }) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true); setMessage('');
    try {
      if (mode === 'login') {
        const data = await loginUser({ email, password });
        if (data.session) { localStorage.setItem('civicassist.session', JSON.stringify(data.session)); setMessage('Logged in!'); setTimeout(() => { onClose(); window.location.reload(); }, 500); }
      } else {
        await signupUser({ email, password }); setMessage('Check your email to confirm.');
      }
    } catch { setMessage(mode === 'login' ? 'Login failed.' : 'Signup failed.'); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', h); return () => document.removeEventListener('keydown', h);
  }, [onClose]);

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div onClick={onClose} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <div className="relative z-10 w-full max-w-[400px] mx-4 bg-surfaceContainerLowest border border-outlineGhost rounded-2xl p-8 shadow-xl animate-scale-in">
        <button onClick={onClose} className="absolute top-4 right-4 w-7 h-7 rounded-full flex items-center justify-center text-onSurfaceVariant hover:text-onSurface hover:bg-surfaceContainerHigh transition-colors">✕</button>
        <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center mb-5"><span className="text-sm font-bold text-onPrimary">CA</span></div>
        <h2 className="headline-md mb-1">{mode === 'login' ? 'Welcome Back' : 'Create Account'}</h2>
        <p className="body-sm text-onSurfaceVariant mb-6">{mode === 'login' ? 'Access your saved data.' : 'Start tracking your eligibility.'}</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div><label className="label-text block mb-1.5">Email</label><input type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full input-field" placeholder="you@example.com" required /></div>
          <div><label className="label-text block mb-1.5">Password</label><input type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full input-field" placeholder="••••••••" required /></div>
          {message && <div className={`text-sm py-2 px-3 rounded-lg ${message.includes('fail') ? 'bg-errorContainer/30 text-error' : 'bg-primary/8 text-primary'}`}>{message}</div>}
          <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-50">
            {loading ? 'Processing...' : mode === 'login' ? 'Sign In' : 'Sign Up'}
          </button>
        </form>
        <p className="text-center mt-5 body-sm text-onSurfaceVariant">
          {mode === 'login' ? "Don't have an account? " : 'Already registered? '}
          <button onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setMessage(''); }} className="text-primary font-semibold hover:underline">{mode === 'login' ? 'Sign Up' : 'Sign In'}</button>
        </p>
      </div>
    </div>
  );
}

export default function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);
  if (!isOpen || !mounted) return null;
  return createPortal(<AuthModalContent onClose={onClose} />, document.body);
}
