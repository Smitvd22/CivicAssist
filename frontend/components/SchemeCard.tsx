'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { MatchResult } from '../types';

interface SchemeCardProps {
  result: MatchResult;
  index?: number;
}

function ScoreRing({ score, size = 44 }: { score: number; size?: number }) {
  const radius = (size - 6) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const color = score >= 80 ? 'var(--color-primary)' : score >= 50 ? '#F4B942' : 'var(--color-error)';

  return (
    <div className="score-ring" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <circle className="track" cx={size / 2} cy={size / 2} r={radius} strokeWidth={3} />
        <circle className="progress" cx={size / 2} cy={size / 2} r={radius} strokeWidth={3} stroke={color} strokeDasharray={circumference} strokeDashoffset={offset} />
      </svg>
      <span className="absolute text-xs font-bold font-body" style={{ color }}>{Math.round(score)}</span>
    </div>
  );
}

export default function SchemeCard({ result, index = 0 }: SchemeCardProps) {
  const { scheme, eligible, score, matchedCriteria, missingCriteria } = result;
  const searchParams = useSearchParams();
  const params = new URLSearchParams(searchParams.toString());
  params.set('id', scheme.id);
  const href = `/scheme?${params.toString()}`;
  const cat = (scheme.scheme_category || [])[0] || 'GENERAL';

  return (
    <div className="card card-glow p-6 lg:p-7 transition-all duration-200 hover:translate-y-[-2px]">
      {/* Top */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full text-[0.65rem] font-bold font-body uppercase tracking-wide bg-primary/10 text-primary">{cat}</span>
          {eligible && <span className="px-2.5 py-0.5 rounded-full text-[0.6rem] font-semibold font-body text-primary/70 bg-primary/5">Eligible</span>}
        </div>
        <ScoreRing score={score} />
      </div>

      {/* Title */}
      <h2 className="font-display text-lg font-bold mb-2 leading-snug">{scheme.name}</h2>
      <p className="body-sm text-onSurfaceVariant mb-5 line-clamp-2">{scheme.description}</p>

      {/* Info */}
      <div className="flex flex-wrap gap-4 mb-5">
        {scheme.benefits && (
          <div className="flex items-start gap-2">
            <span className="text-primary text-sm mt-0.5">₹</span>
            <div>
              <span className="label-text block mb-0.5">Benefits</span>
              <span className="text-xs text-onSurface/90">{scheme.benefits}</span>
            </div>
          </div>
        )}
      </div>

      {/* Eligibility + CTA */}
      <div className="flex flex-col md:flex-row justify-between items-end gap-4 pt-4 border-t border-outlineGhost">
        <div className="flex flex-col gap-1.5 flex-1">
          {(matchedCriteria || []).slice(0, 2).map((c, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-primary" />
              <span className="text-xs text-onSurface/80">{c}</span>
            </div>
          ))}
          {(missingCriteria || []).slice(0, 1).map((c, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-error" />
              <span className="text-xs text-error/80">{c}</span>
            </div>
          ))}
          {(!matchedCriteria || matchedCriteria.length === 0) && result.totalRules !== undefined && result.totalRules > 0 && (
            <div className="flex items-center gap-2">
              <span className={`w-1.5 h-1.5 rounded-full ${eligible ? 'bg-primary' : 'bg-error'}`} />
              <span className={`text-xs ${eligible ? 'text-onSurface/80' : 'text-error/80'}`}>Matched {result.matchedRules}/{result.totalRules} criteria</span>
            </div>
          )}
        </div>
        <Link href={href} className="btn-outline !py-2 !px-6 text-xs w-full md:w-auto text-center">
          View Details →
        </Link>
      </div>
    </div>
  );
}
