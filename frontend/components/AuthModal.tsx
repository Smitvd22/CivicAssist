'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { loginUser, signupUser } from '../services/api';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

function AuthModalContent({ onClose }: { onClose: () => void }) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      if (mode === 'login') {
        const data = await loginUser({ email, password });
        if (data.session) {
          localStorage.setItem('civicassist.session', JSON.stringify(data.session));
          setMessage('Logged in successfully!');
          setTimeout(() => {
            onClose();
            window.location.reload();
          }, 500);
        }
      } else {
        await signupUser({ email, password });
        setMessage('Check your email to confirm signup.');
      }
    } catch {
      setMessage(mode === 'login' ? 'Login failed. Check credentials.' : 'Signup failed.');
    } finally {
      setLoading(false);
    }
  };

  // Close on Escape key
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  return (
    <div
      style={{ position: 'fixed', inset: 0, zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.75)',
          backdropFilter: 'blur(8px)',
        }}
      />

      {/* Modal Card */}
      <div
        style={{
          position: 'relative',
          zIndex: 1,
          width: '100%',
          maxWidth: '420px',
          margin: '0 16px',
          backgroundColor: 'rgba(23, 31, 51, 0.97)',
          backdropFilter: 'blur(20px)',
          borderRadius: '1.5rem',
          padding: '2.5rem',
          border: '1px solid rgba(69, 70, 82, 0.15)',
          boxShadow: '0 20px 80px rgba(0,0,0,0.6), 0 0 40px rgba(68,216,241,0.05)',
          animation: 'slideUp 0.3s ease-out',
        }}
      >
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-onSurfaceVariant hover:text-onSurface transition-colors text-xl leading-none"
        >
          ✕
        </button>

        <h2 className="headline-md mb-2">{mode === 'login' ? 'Welcome Back' : 'Create Account'}</h2>
        <p className="body-sm text-onSurfaceVariant mb-8">
          {mode === 'login' ? 'Access your saved preferences' : 'Start tracking your eligibility'}
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="label-text block mb-2">Email</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full bg-transparent border-b border-outlineVariant text-onSurface font-body pb-3 outline-none focus:border-primary transition-colors"
              placeholder="you@example.com"
              required
            />
          </div>
          <div>
            <label className="label-text block mb-2">Password</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full bg-transparent border-b border-outlineVariant text-onSurface font-body pb-3 outline-none focus:border-primary transition-colors"
              placeholder="••••••••"
              required
            />
          </div>

          {message && (
            <p className={`body-sm ${message.includes('fail') ? 'text-error' : 'text-primary'}`}>
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-br from-primary to-primaryContainer text-onPrimary rounded-full py-3.5 font-body font-semibold text-sm transition-all shadow-[0_4px_20px_rgba(68,216,241,0.15)] hover:-translate-y-0.5 hover:shadow-[0_6px_24px_rgba(68,216,241,0.25)] disabled:opacity-50"
          >
            {loading ? 'Processing...' : mode === 'login' ? 'Sign In' : 'Sign Up'}
          </button>
        </form>

        <p className="text-center mt-6 body-sm text-onSurfaceVariant">
          {mode === 'login' ? "Don't have an account? " : 'Already registered? '}
          <button
            onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setMessage(''); }}
            className="text-primary hover:underline font-medium"
          >
            {mode === 'login' ? 'Sign Up' : 'Sign In'}
          </button>
        </p>
      </div>
    </div>
  );
}

export default function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!isOpen || !mounted) return null;

  // Portal renders at document.body level, escaping all parent stacking contexts
  return createPortal(
    <AuthModalContent onClose={onClose} />,
    document.body
  );
}
