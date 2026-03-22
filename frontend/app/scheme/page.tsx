'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { fetchSchemeById, fetchSimilarSchemes, generateSchemeVideo } from '../../services/api';
import { addOptedScheme } from '../../services/profileApi';
import { Scheme } from '../../types';
import { useDynamicResultsPath } from '../../hooks/useDynamicResultsPath';

type VideoStatus = 'idle' | 'loading' | 'ready' | 'error' | 'disabled';

function SchemeContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get('id') || '';
  const [scheme, setScheme] = useState<Scheme | null>(null);
  const [similar, setSimilar] = useState<Scheme[]>([]);
  const [loading, setLoading] = useState(true);
  const [videoStatus, setVideoStatus] = useState<VideoStatus>('idle');
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [videoScript, setVideoScript] = useState<string | null>(null);
  const [videoError, setVideoError] = useState('');
  const [videoInitiated, setVideoInitiated] = useState(false);
  const [applyStatus, setApplyStatus] = useState<'idle' | 'saving' | 'success' | 'error'>('idle');
  const [applyMessage, setApplyMessage] = useState('');
  const { path: dynamicResultsPath } = useDynamicResultsPath();

  useEffect(() => {
    async function load() {
      try {
        const [s, sim] = await Promise.all([fetchSchemeById(id), fetchSimilarSchemes(id)]);
        setScheme(s);
        setSimilar(sim || []);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    }
    if (id) load();
  }, [id]);

  useEffect(() => { setVideoStatus('idle'); setVideoUrl(null); setVideoScript(null); setVideoError(''); setVideoInitiated(false); }, [id]);
  useEffect(() => { setApplyStatus('idle'); setApplyMessage(''); }, [scheme?.id]);

  if (loading) {
    return (
      <div className="flex flex-col gap-5">
        <div className="skeleton w-32 h-4" />
        <div className="card p-8"><div className="skeleton w-20 h-4 mb-3" /><div className="skeleton w-2/3 h-10 mb-3" /><div className="skeleton w-full h-4 mb-2" /><div className="skeleton w-1/2 h-4 mb-6" /><div className="flex gap-3"><div className="skeleton w-28 h-10 !rounded-full" /><div className="skeleton w-32 h-10 !rounded-full" /></div></div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5"><div className="skeleton w-full h-56" /><div className="skeleton w-full h-56" /></div>
      </div>
    );
  }

  if (!scheme) {
    return (
      <div className="text-center py-20">
        <h2 className="headline-md text-onSurfaceVariant mb-2">Scheme not found</h2>
        <Link href="/" className="text-primary font-medium hover:underline">← Go back home</Link>
      </div>
    );
  }

  const complexityLabel = scheme.application_complexity || 'medium';
  const processSteps = (scheme.application_process || '').split(/\.\s+/).filter(s => s.trim().length > 3).map(s => s.trim().replace(/\.$/, ''));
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
  const backHref = backQuery ? `/results?${backQuery}` : dynamicResultsPath || '/results';

  const handleApplyClick = async () => {
    if (!scheme) return;
    setApplyStatus('saving');
    setApplyMessage('Saving...');
    try {
      await addOptedScheme(scheme.id);
      setApplyStatus('success');
      setApplyMessage('Added to your applied schemes.');
    } catch (error) {
      setApplyStatus('error');
      setApplyMessage(error instanceof Error ? error.message : 'Unable to save.');
    } finally {
      if (!scheme.link) alert('Application link will be added soon.');
      else window.open(scheme.link, '_blank', 'noopener,noreferrer');
    }
  };

  const handleGenerateVideo = async () => {
    if (!id) return;
    setVideoInitiated(true);
    setVideoStatus('loading');
    setVideoError('');
    try {
      const response = await generateSchemeVideo(id);
      setVideoScript(response.script || null);
      if (response.status === 'disabled') { setVideoUrl(null); setVideoStatus('disabled'); setVideoError(response.message || 'AI video service is not configured.'); return; }
      if (response.videoUrl) { setVideoUrl(response.videoUrl); setVideoStatus('ready'); }
      else { setVideoUrl(null); setVideoStatus('error'); setVideoError(response.message || 'Video URL unavailable.'); }
    } catch (error) { setVideoUrl(null); setVideoStatus('error'); setVideoError(error instanceof Error ? error.message : 'Failed to generate video'); }
  };

  return (
    <div className="flex flex-col gap-0">
      {/* Back */}
      <Link href={backHref} className="text-onSurfaceVariant hover:text-primary transition-colors text-sm inline-flex items-center gap-1.5 mb-6">← Back to Results</Link>

      {/* ═══ HERO ═══ */}
      <div className="card p-8 lg:p-10 mb-6">
        <div className="flex flex-wrap gap-2 mb-3">
          {(scheme.scheme_category || []).map(cat => <span key={cat} className="label-text text-primary">{cat}</span>)}
        </div>
        <h1 className="display-lg mb-4">{scheme.name}</h1>
        <p className="body-md text-onSurfaceVariant max-w-3xl mb-6">{scheme.description}</p>
        <div className="flex flex-wrap gap-2 mb-6">
          {(scheme.tags || []).map(tag => <span key={tag} className="px-3 py-1 rounded-full text-xs font-body bg-surfaceContainerHigh text-onSurfaceVariant border border-outlineGhost">{tag}</span>)}
        </div>
        <div className="flex flex-wrap gap-3">
          <button onClick={handleApplyClick} disabled={!scheme.link} className={`btn-primary ${!scheme.link ? '!opacity-50 !cursor-not-allowed' : ''}`}>
            {!scheme.link ? 'Link unavailable' : 'Apply Now →'}
          </button>
          <a
            href="https://prashanthbachewal.in/wp-content/uploads/2025/07/all-indian-government-schemes-list-2025-207.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-transparent text-onSurface border border-outlineGhost rounded-full px-8 py-3 font-body font-semibold text-sm transition-all hover:bg-[rgba(68,216,241,0.05)] hover:border-[rgba(68,216,241,0.2)]"
          >
            Open PDF
          </a>
        </div>
        {applyMessage && <p className={`mt-3 text-sm ${applyStatus === 'error' ? 'text-error' : 'text-primary'}`}>{applyMessage}</p>}
      </div>

      {/* ═══ OVERVIEW + BENEFIT ═══ */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-5 mb-6">
        <div className="card p-7">
          <h3 className="headline-sm mb-4">Scheme Overview</h3>
          <p className="body-md text-onSurface/85 leading-relaxed mb-5">{scheme.summary || scheme.description}</p>
          <div className="flex flex-wrap gap-6 pt-4 border-t border-outlineGhost">
            <div><span className="label-text block mb-1">Complexity</span><span className="text-sm font-semibold capitalize">{complexityLabel}</span></div>
            <div><span className="label-text block mb-1">Gender</span><span className="text-sm font-semibold">{(scheme.gender || ['All']).join(', ')}</span></div>
            <div><span className="label-text block mb-1">Residence</span><span className="text-sm font-semibold">{(scheme.residence || ['All']).join(', ')}</span></div>
          </div>
        </div>
        <div className="card p-7" style={{ background: 'linear-gradient(135deg, var(--color-primary-container), var(--color-surface-container))' }}>
          <span className="label-text text-primary block mb-2">PRIMARY BENEFIT</span>
          <p className="font-display text-lg font-bold leading-snug mb-4">{scheme.benefits}</p>
          <div className="space-y-2 pt-3 border-t border-primary/10">
            {(scheme.eligibility_rules || []).slice(0, 2).map((rule, i) => (
              <div key={i} className="flex items-center gap-2"><span className="stat-dot" /><span className="body-sm text-onSurface/80">{rule.field} {rule.operator} {String(rule.value)}</span></div>
            ))}
          </div>
        </div>
      </div>

      {/* ═══ ELIGIBILITY ═══ */}
      <div className="mb-6">
        <h2 className="headline-lg text-center mb-6">Eligibility Analysis</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="card p-7">
            <div className="flex items-center gap-2.5 mb-5">
              <span className="text-primary">✓</span>
              <h3 className="headline-sm">Why You Qualify</h3>
            </div>
            <div className="space-y-3">
              {qualifyReasons.map((r, i) => (
                <div key={i} className="flex items-center gap-2.5"><span className="w-1.5 h-1.5 rounded-full bg-primary" /><span className="body-sm">{r}</span></div>
              ))}
              {scheme.eligibility_criteria && <p className="body-sm text-onSurfaceVariant mt-3 pt-3 border-t border-outlineGhost whitespace-pre-line">{scheme.eligibility_criteria}</p>}
            </div>
          </div>
          <div className="card p-7">
            <div className="flex items-center gap-2.5 mb-5">
              <span className="text-error">⚠</span>
              <h3 className="headline-sm">Missing Requirements</h3>
            </div>
            {missingReasons.length > 0 ? (
              <div className="space-y-3">
                {missingReasons.map((r, i) => (
                  <div key={i} className="flex items-center gap-2.5"><span className="w-1.5 h-1.5 rounded-full bg-error" /><span className="body-sm">{r}</span></div>
                ))}
              </div>
            ) : (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-primary/5 border border-primary/10">
                <span className="text-primary">✓</span>
                <p className="body-sm text-primary font-medium">No missing requirements — you appear fully eligible!</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ═══ DOCS + STEPS ═══ */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
        <div className="card p-7">
          <h3 className="headline-sm mb-5">📋 Required Documents</h3>
          <div className="space-y-0.5">
            {(scheme.required_documents || []).map((doc, i) => (
              <div key={i} className={`flex items-center gap-3 py-2.5 px-3 rounded-lg ${i % 2 === 1 ? 'bg-surfaceContainerLow/50' : ''}`}>
                <span className="w-6 h-6 rounded bg-surfaceContainerHigh flex items-center justify-center text-[0.6rem] font-bold text-onSurfaceVariant">{i + 1}</span>
                <span className="body-sm">{doc}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="card p-7">
          <h3 className="headline-sm mb-5">🗺️ Step-by-Step Guide</h3>
          <div className="space-y-0">
            {processSteps.length > 0 ? processSteps.map((s, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="flex flex-col items-center shrink-0">
                  <span className="w-7 h-7 rounded-full bg-primary/10 border border-primary/15 flex items-center justify-center text-xs font-bold text-primary">{i + 1}</span>
                  {i < processSteps.length - 1 && <div className="w-0.5 h-6 bg-outlineGhost mt-1" />}
                </div>
                <p className="body-sm pt-1 pb-3">{s}.</p>
              </div>
            )) : <p className="body-sm text-onSurfaceVariant">Application process details not available.</p>}
          </div>
        </div>
      </div>

      {/* ═══ AI VIDEO ═══ */}
      <div className="card p-7 mb-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="label-text text-primary block mb-1">AI EXPLAINER</span>
            <h3 className="headline-sm mb-1">Watch a generated summary</h3>
            <p className="body-sm text-onSurfaceVariant max-w-xl">AI-generated narrated video summarizing this scheme's eligibility and benefits.</p>
          </div>
          <button
            onClick={handleGenerateVideo}
            disabled={videoStatus === 'loading' || videoStatus === 'disabled'}
            className={`btn-outline text-sm ${videoStatus === 'loading' || videoStatus === 'disabled' ? '!opacity-50 !cursor-not-allowed' : ''}`}
          >
            {videoStatus === 'loading' ? <><div className="w-3.5 h-3.5 border-2 border-primary border-t-transparent rounded-full animate-spin" /> Generating...</> : videoStatus === 'ready' ? 'Regenerate' : 'Generate Video'}
          </button>
        </div>
        {videoInitiated && (
          <div className="mt-5">
            {videoStatus === 'ready' && videoUrl ? (
              <video controls src={videoUrl} className="w-full aspect-video rounded-xl border border-outlineGhost bg-surfaceContainerLowest" />
            ) : videoStatus === 'loading' ? (
              <div className="aspect-video w-full rounded-xl border border-dashed border-outlineGhost flex items-center justify-center bg-surfaceContainerLow/50">
                <div className="flex flex-col items-center gap-2"><div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" /><span className="body-sm text-onSurfaceVariant">Generating...</span></div>
              </div>
            ) : null}
            {videoScript && <div className="mt-4 rounded-xl border border-outlineGhost bg-surfaceContainerHigh/50 p-4"><p className="label-text mb-1">Script</p><p className="body-sm whitespace-pre-line">{videoScript}</p></div>}
            {videoError && <p className="mt-3 text-sm text-error">{videoError}</p>}
          </div>
        )}
      </div>

      {/* ═══ SIMILAR ═══ */}
      {similar.length > 0 && (
        <div className="mb-6">
          <h2 className="headline-lg mb-5">Similar Schemes</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {similar.slice(0, 3).map(s => (
              <Link key={s.id} href={`/scheme?id=${s.id}`}>
                <div className="card card-hover p-5 cursor-pointer">
                  <h4 className="headline-sm mb-2 line-clamp-1">{s.name}</h4>
                  <p className="body-sm text-onSurfaceVariant line-clamp-2 mb-3">{s.description}</p>
                  <div className="flex flex-wrap gap-1">{(s.tags || []).slice(0, 2).map(t => <span key={t} className="px-2 py-0.5 rounded-full text-[0.6rem] font-body bg-surfaceContainerHigh text-onSurfaceVariant">{t}</span>)}</div>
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
    <Suspense fallback={<div className="py-20 text-center"><div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" /></div>}>
      <SchemeContent />
    </Suspense>
  );
}
