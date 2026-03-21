'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { MatchResult } from '../types';

interface SchemeCardProps {
  result: MatchResult;
  index?: number;
}

export default function SchemeCard({ result, index = 0 }: SchemeCardProps) {
  const { scheme, eligible, score, matchedCriteria, missingCriteria } = result;
  const searchParams = useSearchParams();

  const statusColor = eligible
    ? 'bg-[rgba(68,216,241,0.1)] text-primary border-[rgba(68,216,241,0.2)]'
    : score >= 50
    ? 'bg-[rgba(255,180,171,0.1)] text-error border-[rgba(255,180,171,0.2)]'
    : 'bg-[rgba(198,197,212,0.1)] text-onSurfaceVariant border-[rgba(198,197,212,0.2)]';

  const statusLabel = eligible ? 'Eligible' : score >= 50 ? 'Partial Match' : 'Low Match';

  const params = new URLSearchParams(searchParams.toString());
  params.set('id', scheme.id);
  const href = `/scheme?${params.toString()}`;

  return (
    <Link href={href}>
      <div
        className={`bg-surfaceContainerHighest/50 backdrop-blur-[20px] rounded-[1.5rem] p-8 border border-outlineGhost shadow-[0_10px_40px_rgba(0,0,0,0.2)] transition-all duration-400 relative overflow-hidden group hover:-translate-y-1.5 hover:border-[#454652]/40 hover:shadow-[0_20px_60px_rgba(0,0,0,0.4),0_0_30px_rgba(68,216,241,0.08)] cursor-pointer ${index % 2 === 1 ? 'ml-[3%]' : ''}`}
        style={{ animationDelay: `${index * 80}ms` }}
      >
        <div className="absolute inset-0 bg-surfaceVariant/40 -z-10" />

        <div className="flex justify-between items-start gap-4">
          <div className="flex-1 min-w-0">
            <h2 className="headline-md truncate">{scheme.name}</h2>
            <p className="body-sm text-onSurfaceVariant mt-1.5 line-clamp-2">{scheme.description}</p>
          </div>
          <div className="flex flex-col items-end gap-2 shrink-0">
            <span className={`px-3 py-1 rounded-full text-[0.65rem] font-bold font-body uppercase tracking-[0.1em] border ${statusColor}`}>
              {statusLabel}
            </span>
            <span className="text-xs font-body text-onSurfaceVariant">{score}% match</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mt-4">
          {(scheme.tags || []).slice(0, 3).map(tag => (
            <span key={tag} className="px-2.5 py-1 rounded-full text-[0.65rem] font-body font-medium bg-surfaceContainerHigh text-onSurfaceVariant">
              {tag}
            </span>
          ))}
          {(scheme.scheme_category || []).slice(0, 1).map(cat => (
            <span key={cat} className="px-2.5 py-1 rounded-full text-[0.65rem] font-body font-medium bg-primaryContainer/50 text-primary">
              {cat}
            </span>
          ))}
        </div>

        <div className="flex flex-col gap-1.5 mt-4">
          {(matchedCriteria || []).slice(0, 2).map((c, i) => (
            <div key={i} className="flex items-center gap-3 py-1.5">
              <span className="w-1.5 h-1.5 min-w-[6px] rounded-full bg-primary shadow-[0_0_8px_theme('colors.primary')]" />
              <span className="body-sm text-onSurface/80">{c}</span>
            </div>
          ))}
          {(missingCriteria || []).slice(0, 1).map((c, i) => (
            <div key={i} className="flex items-center gap-3 py-1.5">
              <span className="w-1.5 h-1.5 min-w-[6px] rounded-full bg-error shadow-[0_0_8px_theme('colors.error')]" />
              <span className="body-sm text-error/70">{c}</span>
            </div>
          ))}
          {(!matchedCriteria || matchedCriteria.length === 0) && result.totalRules !== undefined && result.totalRules > 0 && (
            <div className="flex items-center gap-3 py-1.5">
              <span className={`w-1.5 h-1.5 min-w-[6px] rounded-full ${eligible ? 'bg-primary shadow-[0_0_8px_theme("colors.primary")]' : 'bg-error shadow-[0_0_8px_theme("colors.error")]'}`} />
              <span className={`body-sm ${eligible ? 'text-onSurface/80' : 'text-error/70'}`}>
                Matched {result.matchedRules} of {result.totalRules} criteria
              </span>
            </div>
          )}
        </div>

        <div className="mt-5 pt-4 border-t border-outlineGhost">
          <p className="body-sm text-primary/80 line-clamp-1">{scheme.benefits}</p>
        </div>
      </div>
    </Link>
  );
}
