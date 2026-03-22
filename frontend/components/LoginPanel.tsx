'use client';

import { ChangeEvent, FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { loginUser, signupUser } from '../services/api';
import { saveProfile } from '../services/profileApi';

const ANSWER_CACHE_KEY = 'civicassist.cachedAnswers';
const PROFILE_CACHE_KEY = 'civicassist.cachedProfile';

export default function LoginPanel() {
  const [formState, setFormState] = useState({ email: '', password: '' });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const router = useRouter();

  const syncCachedProfile = async () => {
    if (typeof window === 'undefined') return;
    const cached = localStorage.getItem(PROFILE_CACHE_KEY);
    if (!cached) return;
    try {
      const payload = JSON.parse(cached);
      await saveProfile(payload);
      localStorage.removeItem(PROFILE_CACHE_KEY);
      localStorage.removeItem(ANSWER_CACHE_KEY);
    } catch (error) {
      console.warn('Unable to sync cached profile', error);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus('loading');
    setMessage('');
    try {
      let payload;
      if (mode === 'login') {
        payload = await loginUser(formState);
        if (typeof window !== 'undefined') {
          localStorage.setItem('civicassist.session', JSON.stringify(payload));
          await syncCachedProfile();
        }
        setMessage('Session established. Tokens available in response payload.');
        setTimeout(() => {
          router.push('/workspace');
        }, 600);
      } else {
        if (typeof window !== 'undefined') {
          localStorage.setItem('pendingSignupEmail', formState.email);
        }
        payload = await signupUser(formState);
        setMessage('Account created. Check your inbox to verify the signup link.');
      }
      setStatus('success');
    } catch (error) {
      setStatus('error');
      setMessage(error instanceof Error ? error.message : 'Unable to process request');
    }
  };

  const handleChange = (field: 'email' | 'password') => (event: ChangeEvent<HTMLInputElement>) => {
    setFormState((prev) => ({ ...prev, [field]: event.target.value }));
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <p className="text-sm uppercase tracking-wide text-civicBlue">Team access</p>
      <h2 className="mt-2 text-2xl font-semibold">Access CivicAssist</h2>
      <p className="mt-1 text-sm text-slate-600">
        Use Supabase auth to log in or spin up a fresh account for testing.
      </p>
      <div className="mt-4 grid grid-cols-2 gap-2 text-sm font-semibold">
        {(['login', 'signup'] as const).map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => setMode(option)}
            className={`rounded-lg border px-3 py-2 ${
              mode === option ? 'border-civicBlue text-civicBlue' : 'border-transparent bg-slate-100 text-slate-500'
            }`}
          >
            {option === 'login' ? 'Log in' : 'Sign up'}
          </button>
        ))}
      </div>
      <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
        <div className="space-y-1">
          <label htmlFor="email" className="text-sm font-medium text-slate-700">
            Email
          </label>
          <input
            id="email"
            type="email"
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
            placeholder="analyst@civic.gov"
            value={formState.email}
            onChange={handleChange('email')}
            required
          />
        </div>
        <div className="space-y-1">
          <label htmlFor="password" className="text-sm font-medium text-slate-700">
            Password
          </label>
          <input
            id="password"
            type="password"
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
            placeholder="••••••••"
            value={formState.password}
            onChange={handleChange('password')}
            required
          />
        </div>
        <button
          type="submit"
          className="w-full rounded-lg bg-civicBlue py-2 font-semibold text-white transition hover:opacity-90"
          disabled={status === 'loading'}
        >
          {status === 'loading' ? 'Processing…' : mode === 'login' ? 'Sign in' : 'Create account'}
        </button>
      </form>
      {message && (
        <p
          className={`mt-4 text-sm ${status === 'error' ? 'text-red-600' : 'text-green-600'}`}
        >
          {message}
        </p>
      )}
    </section>
  );
}
