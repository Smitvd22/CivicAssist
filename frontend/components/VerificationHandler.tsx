'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { confirmSignup } from '../services/api';

type Status = 'idle' | 'verifying' | 'success' | 'error';

export default function VerificationHandler() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const token = searchParams.get('token');
    const type = searchParams.get('type');

    if (!token || !type) {
      return;
    }

    const email = typeof window !== 'undefined' ? localStorage.getItem('pendingSignupEmail') : null;

    if (!email) {
      setStatus('error');
      setMessage('Missing signup context. Please log in manually.');
      return;
    }

    let cancelled = false;

    async function runVerification() {
      try {
        setStatus('verifying');
        setMessage('Verifying your CivicAssist account…');
        const session = await confirmSignup({ email, token, type });
        if (cancelled) return;
        localStorage.removeItem('pendingSignupEmail');
        localStorage.setItem('civicassist.session', JSON.stringify(session));
        setStatus('success');
        setMessage('Account verified! Redirecting to your workspace…');
        setTimeout(() => {
          router.replace('/workspace');
        }, 1200);
      } catch (error) {
        if (cancelled) return;
        setStatus('error');
        setMessage(error instanceof Error ? error.message : 'Verification failed. Please log in manually.');
      }
    }

    runVerification();

    return () => {
      cancelled = true;
    };
  }, [router, searchParams]);

  if (status === 'idle') {
    return null;
  }

  const tone = status === 'error' ? 'text-red-600 border-red-200 bg-red-50' : 'text-civicBlue border-civicBlue/40 bg-civicBlue/10';

  return (
    <div className={`mb-6 rounded-lg border px-4 py-3 text-sm ${tone}`}>
      {message}
    </div>
  );
}
