'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { fetchProfile } from '../../services/profileApi';
import { fetchSchemeById } from '../../services/api';
import type { Scheme } from '../../types';

export default function AppliedSchemesPage() {
  const [loading, setLoading] = useState(true);
  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const profile = await fetchProfile();
        if (cancelled) return;
        if (!profile) { setSchemes([]); return; }
        const ids = Array.isArray(profile.opted_schemes) ? profile.opted_schemes : [];
        if (!ids.length) { setSchemes([]); return; }
        const results = await Promise.all(ids.map(async (id: string) => { try { return await fetchSchemeById(id); } catch { return null; } }));
        if (!cancelled) setSchemes(results.filter(Boolean) as Scheme[]);
      } catch { if (!cancelled) setError('Please sign in to view applied schemes.'); }
      finally { if (!cancelled) setLoading(false); }
    }
    load();
    return () => { cancelled = true; };
  }, []);

  if (loading) return <div className="card p-10 flex justify-center"><div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>;
  if (error) return <div className="card p-6"><span className="text-sm text-error">{error}</span></div>;

  return (
    <section className="py-6 space-y-6">
      <header>
        <span className="label-text text-primary block mb-2">MY APPLICATIONS</span>
        <h1 className="headline-lg">Applied Schemes</h1>
        <p className="body-sm text-onSurfaceVariant mt-2">Schemes you've marked as applied.</p>
      </header>

      {schemes.length === 0 ? (
        <div className="card p-10 text-center">
          <h3 className="headline-sm mb-2">No applied schemes yet</h3>
          <p className="body-sm text-onSurfaceVariant">Visit a scheme detail page and click "Apply Now" to track it here.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {schemes.map(s => (
            <div key={s.id} className="card card-hover p-6">
              <span className="label-text text-primary block mb-1">{s.scheme_category?.[0] || 'Scheme'}</span>
              <h2 className="headline-sm line-clamp-1 mb-2">{s.name}</h2>
              <p className="body-sm text-onSurfaceVariant line-clamp-2 mb-4">{s.description}</p>
              <div className="flex items-center justify-between text-xs pt-3 border-t border-outlineGhost">
                <span className="text-onSurfaceVariant">Complexity: <span className="font-semibold text-onSurface capitalize">{s.application_complexity || 'medium'}</span></span>
                <Link href={`/scheme?id=${s.id}`} className="text-primary font-semibold hover:underline">View details →</Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
