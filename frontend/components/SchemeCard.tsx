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

  const matchColor = score >= 80 ? 'text-[#44d8f1]' : score >= 50 ? 'text-[#F4B942]' : 'text-[#ffb4ab]';

  const params = new URLSearchParams(searchParams.toString());
  params.set('id', scheme.id);
  const href = `/scheme?${params.toString()}`;

  const primaryCategory = (scheme.scheme_category || [])[0] || 'GENERAL';

  return (
    <div
      className="bg-[#171f33] rounded-[1rem] p-6 lg:p-8 border border-[#2d3449] shadow-lg transition-all duration-300 relative overflow-hidden group hover:border-[#44d8f1]/30 hover:shadow-[0_8px_30px_rgba(0,0,0,0.5)]"
      style={{ animationDelay: `${index * 80}ms` }}
    >
      {/* Top Row: Category Badge + Match % */}
      <div className="flex items-center gap-4 mb-4">
        <span className="px-4 py-1 rounded-full text-[0.7rem] font-bold font-body uppercase tracking-wider bg-[#1f3336] text-[#44d8f1]">
          {primaryCategory}
        </span>
        <div className="flex items-center gap-1.5">
          <svg className={`w-4 h-4 ${matchColor}`} fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
          <span className={`text-sm font-bold font-body ${matchColor}`}>{Math.round(score)}% Match</span>
        </div>
      </div>

      {/* Title */}
      <h2 className="text-2xl font-display font-bold mb-3 text-white leading-snug">{scheme.name}</h2>

      {/* Description */}
      <p className="body-md text-[#c6c5d4] leading-relaxed mb-6 max-w-3xl">
        {scheme.description}
      </p>

      {/* Benefits & Info Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {scheme.benefits && (
          <div className="flex items-start gap-3">
            <span className="w-8 h-8 rounded-md bg-[#222a3d] text-[#44d8f1] flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </span>
            <div>
              <span className="text-[0.7rem] font-bold font-body uppercase tracking-wider text-[#c6c5d4] block mb-0.5">Benefits</span>
              <span className="text-[0.95rem] text-white/90">{scheme.benefits}</span>
            </div>
          </div>
        )}
        {scheme.application_complexity && (
          <div className="flex items-start gap-3">
            <span className="w-8 h-8 rounded-md bg-[#222a3d] text-[#44d8f1] flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </span>
            <div>
              <span className="text-[0.7rem] font-bold font-body uppercase tracking-wider text-[#c6c5d4] block mb-0.5">Complexity</span>
              <span className="text-[0.95rem] text-white/90 capitalize">{scheme.application_complexity}</span>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Area: Eligibility (Left) and Buttons (Right) */}
      <div className="flex flex-col md:flex-row justify-between items-end gap-6">
        
        {/* Eligibility Criteria List */}
        <div className="flex flex-col gap-3 flex-1 w-full">
          {(matchedCriteria || []).slice(0, 2).map((c, i) => (
            <div key={i} className="flex items-start gap-3">
              <span className="w-5 h-5 rounded-full bg-[#1f3336] text-[#44d8f1] flex items-center justify-center text-xs shrink-0 mt-0.5">✓</span>
              <span className="text-[0.95rem] text-white/80 leading-snug">{c}</span>
            </div>
          ))}
          {(missingCriteria || []).slice(0, 1).map((c, i) => (
            <div key={i} className="flex items-start gap-3">
              <span className="w-5 h-5 rounded-full bg-[#93000a] text-[#ffb4ab] flex items-center justify-center text-xs shrink-0 mt-0.5">!</span>
              <span className="text-[0.95rem] text-[#ffb4ab]/90 leading-snug">{c}</span>
            </div>
          ))}
          {(!matchedCriteria || matchedCriteria.length === 0) && result.totalRules !== undefined && result.totalRules > 0 && (
            <div className="flex items-start gap-3">
              <span className={`w-5 h-5 rounded-full ${eligible ? 'bg-[#1f3336] text-[#44d8f1]' : 'bg-[#93000a] text-[#ffb4ab]'} flex items-center justify-center text-xs shrink-0 mt-0.5`}>
                {eligible ? '✓' : '!'}
              </span>
              <span className={`text-[0.95rem] ${eligible ? 'text-white/80' : 'text-[#ffb4ab]/90'} leading-snug`}>
                Matched {result.matchedRules} of {result.totalRules} criteria
              </span>
            </div>
          )}
        </div>

        {/* Action Button */}
        <div className="flex flex-col gap-3 shrink-0 w-full md:w-auto">
          <Link
            href={href}
            className="w-full md:w-64 py-3 rounded-lg font-body text-[0.95rem] font-semibold bg-[#283044] text-white hover:bg-[#31394d] transition-all text-center"
          >
            View Details
          </Link>
        </div>

      </div>
    </div>
  );
}
