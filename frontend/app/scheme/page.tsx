'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import DocumentChecklist from '../../components/DocumentChecklist';
import SchemeCard from '../../components/SchemeCard';
import { fetchSchemeById, fetchSimilarSchemes } from '../../services/api';
import { Scheme, MatchResult } from '../../types';

function SchemeContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get('id') || '';
  const [scheme, setScheme] = useState<Scheme | null>(null);
  const [similar, setSimilar] = useState<MatchResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedSection, setExpandedSection] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const [s, sim] = await Promise.all([
          fetchSchemeById(id),
          fetchSimilarSchemes(id)
        ]);
        setScheme(s);
        setSimilar(sim.map((sc: Scheme, i: number) => ({
          scheme: sc,
          eligible: true,
          score: 80 - i * 10,
          rank: i + 1,
          matchedCriteria: ['Similar category'],
          missingCriteria: [],
          notes: 'Similar scheme'
        })) as MatchResult[]);
      } catch (err) {
        console.error('Failed to load scheme', err);
      } finally {
        setLoading(false);
      }
    }
    if (id) load();
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-10 h-10 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!scheme) {
    return (
      <div className="text-center py-20">
        <h2 className="headline-md text-onSurfaceVariant">Scheme not found</h2>
        <Link href="/" className="text-primary mt-4 inline-block">← Go back</Link>
      </div>
    );
  }

  const complexityColor = scheme.application_complexity === 'low' ? 'text-primary' : scheme.application_complexity === 'medium' ? 'text-secondary' : 'text-error';

  const toggle = (s: string) => setExpandedSection(expandedSection === s ? null : s);

  return (
    <div className="flex flex-col gap-10 max-w-4xl">
      {/* Back */}
      <Link href="/results" className="text-onSurfaceVariant hover:text-primary transition-colors font-body text-sm inline-flex items-center gap-2">
        ← Back to Results
      </Link>

      {/* Header */}
      <div>
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <h1 className="headline-lg text-onSurface">{scheme.name}</h1>
          <span className={`px-3.5 py-1.5 rounded-full text-[0.7rem] font-bold font-body uppercase tracking-[0.1em] ${complexityColor} bg-surfaceContainerHigh`}>
            {scheme.application_complexity} complexity
          </span>
        </div>
        <p className="body-md text-onSurfaceVariant mt-3">{scheme.description}</p>
        <div className="flex flex-wrap gap-2 mt-4">
          {(scheme.tags || []).map(tag => (
            <span key={tag} className="px-3 py-1 rounded-full text-xs font-body bg-surfaceContainerHigh text-onSurfaceVariant">{tag}</span>
          ))}
        </div>
      </div>

      {/* 1. Summary */}
      <div className="bg-surfaceContainer/80 backdrop-blur-[16px] rounded-[1.5rem] p-8 border border-outlineGhost">
        <h3 className="headline-sm mb-4">Summary</h3>
        <p className="body-md text-onSurface/90 leading-relaxed">{scheme.summary || scheme.description}</p>
      </div>

      {/* 2. Eligibility Criteria */}
      <div className="bg-surfaceContainer/80 backdrop-blur-[16px] rounded-[1.5rem] p-8 border border-outlineGhost">
        <h3 className="headline-sm mb-4">Eligibility Criteria</h3>
        <p className="body-sm text-onSurface/80 leading-relaxed whitespace-pre-line">{scheme.eligibility_criteria || 'No specific criteria listed.'}</p>
        
        {scheme.eligibility_rules && scheme.eligibility_rules.length > 0 && (
          <div className="mt-4 space-y-2">
            {scheme.eligibility_rules.map((rule, i) => (
              <div key={i} className="flex items-center gap-3 py-2 px-4 rounded-xl bg-surfaceContainerLow">
                <span className="w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_8px_theme('colors.primary')]" />
                <span className="body-sm">{rule.field} {rule.operator} {String(rule.value)}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 3. Benefits */}
      <div className="bg-surfaceContainer/80 backdrop-blur-[16px] rounded-[1.5rem] p-8 border border-outlineGhost">
        <h3 className="headline-sm mb-4">Primary Benefits</h3>
        <p className="body-md text-primary/90 leading-relaxed">{scheme.benefits}</p>
      </div>

      {/* 4. Required Documents */}
      <div className="bg-surfaceContainer/80 backdrop-blur-[16px] rounded-[1.5rem] p-8 border border-outlineGhost">
        <DocumentChecklist documents={scheme.required_documents || []} />
      </div>

      {/* 5. Application Process */}
      <div className="bg-surfaceContainer/80 backdrop-blur-[16px] rounded-[1.5rem] border border-outlineGhost overflow-hidden">
        <button
          onClick={() => toggle('application')}
          className="w-full flex items-center justify-between p-8 hover:bg-white/5 transition-colors"
        >
          <h3 className="headline-sm">Application Process</h3>
          <span className="text-onSurfaceVariant text-xl transition-transform" style={{ transform: expandedSection === 'application' ? 'rotate(180deg)' : '' }}>▾</span>
        </button>
        {expandedSection === 'application' && (
          <div className="px-8 pb-8">
            <p className="body-sm text-onSurface/80 leading-relaxed whitespace-pre-line">{scheme.application_process || 'Application process details not available.'}</p>
          </div>
        )}
      </div>

      {/* 6. Similar Schemes */}
      {similar.length > 0 && (
        <div>
          <h3 className="headline-sm mb-6">Similar Schemes</h3>
          <div className="space-y-4">
            {similar.slice(0, 3).map((r, i) => (
              <SchemeCard key={r.scheme.id} result={r} index={i} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function SchemePage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-onSurfaceVariant">Loading scheme...</div>}>
      <SchemeContent />
    </Suspense>
  );
}
