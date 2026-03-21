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
  const [profileName, setProfileName] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const profile = await fetchProfile();
        if (cancelled) return;

        if (!profile) {
          setSchemes([]);
          return;
        }

        setProfileName(profile.name || profile.email || '');
        const ids = Array.isArray(profile.opted_schemes) ? profile.opted_schemes : [];
        if (!ids.length) {
          setSchemes([]);
          return;
        }

        const results = await Promise.all(
          ids.map(async (schemeId: string) => {
            try {
              const scheme = await fetchSchemeById(schemeId);
              return scheme;
            } catch (err) {
              console.warn('Unable to load scheme', schemeId, err);
              return null;
            }
          })
        );

        if (!cancelled) {
          setSchemes(results.filter(Boolean) as Scheme[]);
        }
      } catch (err) {
        if (!cancelled) {
          setError('Please sign in to view applied schemes.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <section className="py-10">
        <div className="rounded-2xl border border-outlineGhost bg-surfaceContainer p-10 flex items-center justify-center">
          <div className="w-10 h-10 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="py-10">
        <div className="rounded-2xl border border-error/40 bg-error/10 p-6 text-error text-sm">{error}</div>
      </section>
    );
  }

  return (
    <section className="py-10 space-y-8">
      <header className="space-y-2">
        <p className="label-text text-primary">My Applications</p>
        <h1 className="headline-lg">Schemes you've applied for</h1>
        <p className="body-sm text-onSurfaceVariant">
          {profileName ? `${profileName}, here are the policies you've marked as applied.` : 'Here are the policies you have started.'}
        </p>
        <div className="flex items-center gap-3 text-xs text-onSurfaceVariant">
          <span className="inline-flex items-center gap-1 rounded-full border border-outlineGhost px-3 py-1">
            <span className="w-2 h-2 rounded-full bg-primary" />
            Tracked locally
          </span>
          <Link href="/guidance" className="text-primary hover:underline">
            Need help finishing an application?
          </Link>
        </div>
      </header>

      {schemes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-outlineGhost bg-surfaceContainerHigh/60 p-8 text-center text-onSurfaceVariant">
          You haven't logged any applied schemes yet. Visit the scheme detail page and use "Apply Now" to track them here.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {schemes.map((scheme) => (
            <article key={scheme.id} className="rounded-2xl border border-outlineGhost bg-surfaceContainer p-6 flex flex-col gap-3">
              <div>
                <p className="label-text text-primary mb-1">{scheme.scheme_category?.[0] || 'Scheme'}</p>
                <h2 className="headline-sm line-clamp-2">{scheme.name}</h2>
              </div>
              <p className="body-sm text-onSurfaceVariant line-clamp-3">{scheme.description}</p>
              <div className="mt-auto flex items-center justify-between text-sm">
                <span className="text-onSurfaceVariant">
                  Complexity: <span className="font-semibold text-onSurface">{scheme.application_complexity || 'medium'}</span>
                </span>
                <Link href={`/scheme?id=${scheme.id}`} className="text-primary font-semibold hover:underline">
                  View details →
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
