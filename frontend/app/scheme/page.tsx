'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { fetchSchemeById, fetchSimilarSchemes } from '../../services/api';
import { Scheme, MatchResult } from '../../types';

function SchemeContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get('id') || '';
  const [scheme, setScheme] = useState<Scheme | null>(null);
  const [similar, setSimilar] = useState<Scheme[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [s, sim] = await Promise.all([
          fetchSchemeById(id),
          fetchSimilarSchemes(id)
        ]);
        setScheme(s);
        setSimilar(sim || []);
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

  const complexityLabel = scheme.application_complexity || 'medium';

  // Parse application process into steps
  const processSteps = (scheme.application_process || '')
    .split(/\.\s+/)
    .filter(s => s.trim().length > 3)
    .map(s => s.trim().replace(/\.$/, ''));

  // Mock some eligibility analysis from the scheme data
  const qualifyReasons = [
    scheme.gender?.includes('All') ? 'Open to all genders' : `Gender: ${(scheme.gender || []).join(', ')}`,
    scheme.caste?.includes('All') ? 'Open to all categories' : `Category: ${(scheme.caste || []).join(', ')}`,
    scheme.age_criteria?.general ? `Age: ${scheme.age_criteria.general.gte || 0}-${scheme.age_criteria.general.lte || 100} years` : 'No age restriction',
  ].filter(Boolean);

  const missingReasons: string[] = [];
  if (scheme.disability) missingReasons.push('Requires disability certification');
  if (scheme.is_student) missingReasons.push('Must be a currently enrolled student');
  if (scheme.is_bpl) missingReasons.push('Requires BPL card/status');

  const backParams = new URLSearchParams(searchParams.toString());
  backParams.delete('id');
  const backQuery = backParams.toString();
  const backHref = backQuery ? `/results?${backQuery}` : '/results';

  return (
    <div className="flex flex-col gap-0">
      {/* Back */}
      <Link href={backHref} className="text-onSurfaceVariant hover:text-primary transition-colors font-body text-sm inline-flex items-center gap-2 mb-6">
        ← Back to Results
      </Link>

      {/* ═══ HERO ═══ */}
      <div className="bg-surfaceContainerLow rounded-[1.5rem] p-10 pb-8 border border-outlineGhost mb-10">
        <div className="flex flex-wrap gap-2 mb-3">
          {(scheme.scheme_category || []).map(cat => (
            <span key={cat} className="label-text text-primary">{cat}</span>
          ))}
        </div>
        <h1 className="font-display text-[2.5rem] font-bold leading-[1.1] tracking-tight text-onSurface mb-4">
          {scheme.name}
        </h1>
        <p className="body-md text-onSurfaceVariant max-w-3xl mb-6">{scheme.description}</p>

        <div className="flex flex-wrap gap-2 mb-8">
          {(scheme.tags || []).map(tag => (
            <span key={tag} className="px-3 py-1 rounded-full text-xs font-body bg-surfaceContainerHigh text-onSurfaceVariant">{tag}</span>
          ))}
        </div>

        <div className="flex gap-4">
          <button className="bg-gradient-to-br from-primary to-primaryContainer text-onPrimary border-none rounded-full px-8 py-3 font-body font-semibold text-sm cursor-pointer transition-all shadow-[0_4px_20px_rgba(68,216,241,0.15)] hover:-translate-y-0.5 hover:shadow-[0_6px_24px_rgba(68,216,241,0.25)] hover:brightness-110">
            Apply Now
          </button>
          <button className="bg-transparent text-onSurface border border-outlineGhost rounded-full px-8 py-3 font-body font-semibold text-sm transition-all hover:bg-[rgba(68,216,241,0.05)] hover:border-[rgba(68,216,241,0.2)]">
            Download PDF
          </button>
        </div>
      </div>

      {/* ═══ OVERVIEW + BENEFIT ═══ */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6 mb-10">
        {/* Overview Card */}
        <div className="bg-surfaceContainer/80 backdrop-blur-[16px] rounded-[1.5rem] p-8 border border-outlineGhost">
          <h3 className="headline-sm mb-5">Scheme Overview</h3>
          <p className="body-md text-onSurface/85 leading-relaxed mb-6">{scheme.summary || scheme.description}</p>

          <div className="flex gap-6 pt-5 border-t border-outlineGhost">
            <div>
              <span className="label-text block mb-1">Complexity</span>
              <span className={`font-body font-semibold text-sm capitalize ${
                complexityLabel === 'low' ? 'text-primary' : complexityLabel === 'high' ? 'text-error' : 'text-secondary'
              }`}>{complexityLabel}</span>
            </div>
            <div>
              <span className="label-text block mb-1">Gender</span>
              <span className="font-body font-semibold text-sm text-onSurface">{(scheme.gender || ['All']).join(', ')}</span>
            </div>
            <div>
              <span className="label-text block mb-1">Residence</span>
              <span className="font-body font-semibold text-sm text-onSurface">{(scheme.residence || ['All']).join(', ')}</span>
            </div>
          </div>
        </div>

        {/* Primary Benefit Card */}
        <div className="bg-gradient-to-br from-primaryContainer/80 to-surfaceContainer rounded-[1.5rem] p-8 border border-[rgba(68,216,241,0.15)]">
          <span className="label-text text-primary block mb-3">Primary Benefit</span>
          <p className="font-display text-lg font-bold text-onSurface leading-snug mb-4">{scheme.benefits}</p>

          <div className="space-y-2 mt-4 pt-4 border-t border-[rgba(68,216,241,0.1)]">
            {(scheme.eligibility_rules || []).slice(0, 2).map((rule, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                <span className="body-sm text-onSurface/80">{rule.field} {rule.operator} {String(rule.value)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ═══ ELIGIBILITY ANALYSIS ═══ */}
      <div className="mb-10">
        <h2 className="headline-lg text-center mb-8">Eligibility Analysis</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Why You Qualify */}
          <div className="bg-surfaceContainer/80 backdrop-blur-[16px] rounded-[1.5rem] p-8 border border-outlineGhost">
            <div className="flex items-center gap-3 mb-6">
              <span className="w-8 h-8 rounded-full bg-primary/15 flex items-center justify-center text-primary text-sm">✓</span>
              <h3 className="headline-sm">Why You Qualify</h3>
            </div>
            <div className="space-y-5">
              {qualifyReasons.map((reason, i) => (
                <div key={i} className="flex items-start gap-3">
                  <span className="w-2 h-2 rounded-full bg-primary shadow-[0_0_8px_theme('colors.primary')] mt-1.5 shrink-0" />
                  <div>
                    <span className="body-sm font-semibold text-onSurface block">{reason}</span>
                  </div>
                </div>
              ))}
              <p className="body-sm text-onSurfaceVariant mt-2 whitespace-pre-line">{scheme.eligibility_criteria}</p>
            </div>
          </div>

          {/* Missing Requirements */}
          <div className="bg-surfaceContainer/80 backdrop-blur-[16px] rounded-[1.5rem] p-8 border border-outlineGhost">
            <div className="flex items-center gap-3 mb-6">
              <span className="w-8 h-8 rounded-full bg-error/15 flex items-center justify-center text-error text-sm">⚠</span>
              <h3 className="headline-sm">Missing Requirements</h3>
            </div>
            {missingReasons.length > 0 ? (
              <div className="space-y-5">
                {missingReasons.map((reason, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <span className="w-2 h-2 rounded-full bg-error shadow-[0_0_8px_theme('colors.error')] mt-1.5 shrink-0" />
                    <span className="body-sm text-onSurface">{reason}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="body-sm text-primary">No missing requirements — you appear fully eligible!</p>
            )}
          </div>
        </div>
      </div>

      {/* ═══ DOCUMENTS + STEP-BY-STEP  ═══ */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
        {/* Required Documents (no checkboxes) */}
        <div className="bg-surfaceContainer/80 backdrop-blur-[16px] rounded-[1.5rem] p-8 border border-outlineGhost">
          <div className="flex items-center gap-3 mb-6">
            <span className="text-lg">📋</span>
            <h3 className="headline-sm">Required Documents</h3>
          </div>
          <div className="space-y-1">
            {(scheme.required_documents || []).map((doc, i) => (
              <div key={i} className={`flex items-center gap-4 py-3 px-4 rounded-xl transition-colors ${
                i % 2 === 1 ? 'bg-surfaceContainerLow' : ''
              }`}>
                <span className="w-6 h-6 rounded-full bg-surfaceContainerHigh flex items-center justify-center text-[0.65rem] font-body font-bold text-onSurfaceVariant shrink-0">
                  {i + 1}
                </span>
                <span className="body-sm text-onSurface">{doc}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Step-by-Step Guide */}
        <div className="bg-surfaceContainer/80 backdrop-blur-[16px] rounded-[1.5rem] p-8 border border-outlineGhost">
          <div className="flex items-center gap-3 mb-6">
            <span className="text-lg">🧭</span>
            <h3 className="headline-sm">Step-by-Step Guide</h3>
          </div>
          <div className="space-y-6">
            {processSteps.length > 0 ? processSteps.map((step, i) => (
              <div key={i} className="flex items-start gap-4">
                <div className="flex flex-col items-center shrink-0">
                  <span className="w-8 h-8 rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center text-xs font-body font-bold text-primary">
                    {i + 1}
                  </span>
                  {i < processSteps.length - 1 && (
                    <div className="w-[2px] h-6 bg-surfaceContainerHigh mt-1" />
                  )}
                </div>
                <div className="pt-1">
                  <p className="body-sm text-onSurface leading-relaxed">{step}.</p>
                </div>
              </div>
            )) : (
              <p className="body-sm text-onSurfaceVariant">Application process details not available for this scheme.</p>
            )}
          </div>
        </div>
      </div>

      {/* ═══ SIMILAR SCHEMES ═══ */}
      {similar.length > 0 && (
        <div className="mb-10">
          <h2 className="headline-lg mb-6">Similar Schemes</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {similar.slice(0, 3).map((s) => (
              <Link key={s.id} href={`/scheme?id=${s.id}`}>
                <div className="bg-surfaceContainerHighest/50 backdrop-blur-[20px] rounded-[1.5rem] p-6 border border-outlineGhost transition-all duration-300 hover:-translate-y-1 hover:border-[#454652]/40 cursor-pointer">
                  <h4 className="headline-sm mb-2 line-clamp-1">{s.name}</h4>
                  <p className="body-sm text-onSurfaceVariant line-clamp-2 mb-3">{s.description}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {(s.tags || []).slice(0, 2).map(tag => (
                      <span key={tag} className="px-2 py-0.5 rounded-full text-[0.6rem] font-body bg-surfaceContainerHigh text-onSurfaceVariant">{tag}</span>
                    ))}
                  </div>
                </div>
              </Link>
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
