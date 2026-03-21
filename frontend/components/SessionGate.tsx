'use client';

import { useEffect, useState } from 'react';

type Props = {
  children: React.ReactNode;
  fallback: React.ReactNode;
};

export default function SessionGate({ children, fallback }: Props) {
  const [hasSession, setHasSession] = useState<boolean | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const raw = localStorage.getItem('civicassist.session');
    if (!raw) {
      setHasSession(false);
      return;
    }
    try {
      const parsed = JSON.parse(raw);
      const token = parsed?.session?.access_token || parsed?.access_token || null;
      setHasSession(Boolean(token));
    } catch (error) {
      console.warn('Unable to parse session payload', error);
      setHasSession(false);
    }
  }, []);

  if (hasSession === null) {
    return <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">Checking session…</div>;
  }

  return hasSession ? <>{children}</> : <>{fallback}</>;
}
