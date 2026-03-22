'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import SchemeCard from '../../components/SchemeCard';
import FilterSidebar from '../../components/FilterSidebar';
import { evaluateUser } from '../../services/api';
import { MatchResult, UserAnswers } from '../../types';

function ageInRange(ageCriteria: { general?: { gte?: number; lte?: number } } | undefined, range: string): boolean {
  if (!ageCriteria?.general) return true;
  const { gte = 0, lte = 200 } = ageCriteria.general;
  if (range === '1-10') return gte <= 10 && lte >= 1;
  if (range === '11-20') return gte <= 20 && lte >= 11;
  if (range === '21-40') return gte <= 40 && lte >= 21;
  if (range === '41-60') return gte <= 60 && lte >= 41;
  if (range === '60+') return lte >= 60;
  return true;
}

function SkeletonCard() {
  return (
    <div className="card p-7">
      <div className="flex gap-3 mb-4"><div className="skeleton w-20 h-5" /><div className="skeleton w-14 h-5" /></div>
      <div className="skeleton w-3/4 h-6 mb-2" />
      <div className="skeleton w-full h-4 mb-1" />
      <div className="skeleton w-2/3 h-4 mb-5" />
      <div className="flex justify-between items-center"><div className="skeleton w-1/3 h-4" /><div className="skeleton w-28 h-9 !rounded-full" /></div>
    </div>
  );
}

function ResultsContent() {
  const searchParams = useSearchParams();
  const [results, setResults] = useState<MatchResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedComplexity, setSelectedComplexity] = useState('All');
  const [selectedGender, setSelectedGender] = useState('All');
  const [selectedAgeRange, setSelectedAgeRange] = useState('All');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const answers: Partial<UserAnswers> = {};
        searchParams.forEach((value, key) => {
          if (key === 'age' || key === 'income') (answers as Record<string, unknown>)[key] = Number(value);
          else if (key === 'disability' || key === 'isStudent' || key === 'isBpl') (answers as Record<string, unknown>)[key] = value === 'true';
          else (answers as Record<string, unknown>)[key] = value;
        });
        const data = await evaluateUser(answers as UserAnswers);
        setResults(data.recommendations || []);
      } catch (err) { console.error('Failed to load results', err); }
      finally { setLoading(false); }
    }
    load();
  }, [searchParams]);

  const categories = Array.from(new Set(results.flatMap(r => r.scheme.scheme_category || [])));
  const allTags = Array.from(new Set(results.flatMap(r => r.scheme.tags || [])));
  const handleTagToggle = (tag: string) => setSelectedTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]);

  const filtered = results.filter(r => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      if (!r.scheme.name.toLowerCase().includes(q) && !r.scheme.description?.toLowerCase().includes(q) && !(r.scheme.tags || []).some(t => t.toLowerCase().includes(q))) return false;
    }
    if (selectedCategory !== 'All' && !(r.scheme.scheme_category || []).includes(selectedCategory)) return false;
    if (selectedComplexity !== 'All' && (r.scheme.application_complexity || '').toLowerCase() !== selectedComplexity.toLowerCase()) return false;
    if (selectedGender !== 'All') { const g = r.scheme.gender || ['All']; if (!g.includes('All') && !g.includes(selectedGender)) return false; }
    if (selectedAgeRange !== 'All' && !ageInRange(r.scheme.age_criteria, selectedAgeRange)) return false;
    if (selectedTags.length > 0 && !selectedTags.some(t => (r.scheme.tags || []).includes(t))) return false;
    return true;
  });

  const eligibleCount = results.filter(r => r.eligible).length;

  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <div>
        <span className="label-text text-primary block mb-2">RESULTS</span>
        <h1 className="display-lg">Your Results</h1>
        <p className="body-md text-onSurfaceVariant mt-3">
          {loading ? 'Analyzing your profile...' : (
            <>Found <span className="text-primary font-semibold">{eligibleCount}</span> eligible schemes out of {results.length} analyzed.</>
          )}
        </p>
      </div>

      {/* Search */}
      <div className="relative">
        <svg className="w-4 h-4 text-onSurfaceVariant absolute left-4 top-1/2 -translate-y-1/2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          type="text"
          placeholder="Search schemes..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          className="w-full input-field pl-11 pr-4"
        />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-8 items-start">
          <div className="card p-5"><div className="skeleton w-16 h-5 mb-4" /><div className="space-y-3"><div className="skeleton w-full h-7" /><div className="skeleton w-full h-7" /><div className="skeleton w-3/4 h-7" /></div></div>
          <div className="space-y-5"><SkeletonCard /><SkeletonCard /><SkeletonCard /></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-8 items-start">
          <FilterSidebar
            categories={categories} selectedCategory={selectedCategory} onCategoryChange={setSelectedCategory}
            showEligibleOnly={false} onEligibleToggle={() => {}}
            selectedComplexity={selectedComplexity} onComplexityChange={setSelectedComplexity}
            selectedGender={selectedGender} onGenderChange={setSelectedGender}
            selectedAgeRange={selectedAgeRange} onAgeRangeChange={setSelectedAgeRange}
            tags={allTags} selectedTags={selectedTags} onTagToggle={handleTagToggle}
          />
          <div className="space-y-4">
            {filtered.length === 0 ? (
              <div className="card p-10 text-center">
                <h3 className="headline-sm mb-2">No schemes found</h3>
                <p className="body-sm text-onSurfaceVariant">Try adjusting your filters.</p>
              </div>
            ) : (
              filtered.map((r, i) => <SchemeCard key={r.scheme.id} result={r} index={i} />)
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function ResultsPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-onSurfaceVariant">Loading...</div>}>
      <ResultsContent />
    </Suspense>
  );
}
