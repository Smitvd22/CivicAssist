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
          if (key === 'age' || key === 'income') {
            (answers as Record<string, unknown>)[key] = Number(value);
          } else if (key === 'disability' || key === 'isStudent' || key === 'isBpl') {
            (answers as Record<string, unknown>)[key] = value === 'true';
          } else {
            (answers as Record<string, unknown>)[key] = value;
          }
        });

        const data = await evaluateUser(answers as UserAnswers);
        setResults(data.recommendations || []);
      } catch (err) {
        console.error('Failed to load results', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [searchParams]);

  const categories = Array.from(new Set(results.flatMap(r => r.scheme.scheme_category || [])));
  const allTags = Array.from(new Set(results.flatMap(r => r.scheme.tags || [])));

  const handleTagToggle = (tag: string) => {
    setSelectedTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const filtered = results.filter(r => {
    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const nameMatch = r.scheme.name.toLowerCase().includes(q);
      const descMatch = r.scheme.description?.toLowerCase().includes(q);
      const tagMatch = (r.scheme.tags || []).some(t => t.toLowerCase().includes(q));
      if (!nameMatch && !descMatch && !tagMatch) return false;
    }
    if (selectedCategory !== 'All' && !(r.scheme.scheme_category || []).includes(selectedCategory)) return false;
    if (selectedComplexity !== 'All' && (r.scheme.application_complexity || '').toLowerCase() !== selectedComplexity.toLowerCase()) return false;
    if (selectedGender !== 'All') {
      const genders = r.scheme.gender || ['All'];
      if (!genders.includes('All') && !genders.includes(selectedGender)) return false;
    }
    if (selectedAgeRange !== 'All' && !ageInRange(r.scheme.age_criteria, selectedAgeRange)) return false;
    if (selectedTags.length > 0) {
      const schemeTags = r.scheme.tags || [];
      if (!selectedTags.some(t => schemeTags.includes(t))) return false;
    }
    return true;
  });

  const eligibleCount = results.filter(r => r.eligible).length;

  return (
    <div className="flex flex-col gap-10">
      <div>
        <h1 className="display-lg text-primary text-glow drop-shadow-[0_0_40px_rgba(68,216,241,0.3)]">
          Your Results
        </h1>
        <p className="body-md text-onSurfaceVariant mt-4 max-w-2xl">
          {loading ? 'Analyzing your profile...' : `Found ${eligibleCount} eligible schemes out of ${results.length} analyzed. Showing ${filtered.length} results.`}
        </p>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
          <svg className="w-5 h-5 text-onSurfaceVariant" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <input
          type="text"
          placeholder="Search schemes by name, description, or tags..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          className="w-full bg-surfaceContainer/80 backdrop-blur-[16px] text-onSurface border border-outlineGhost rounded-2xl pl-12 pr-6 py-4 font-body text-sm focus:outline-none focus:border-primary/40 focus:shadow-[0_0_20px_rgba(68,216,241,0.08)] transition-all placeholder:text-onSurfaceVariant/50"
        />
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-10 h-10 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-10 items-start">
          <FilterSidebar
            categories={categories}
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
            showEligibleOnly={false}
            onEligibleToggle={() => {}}
            selectedComplexity={selectedComplexity}
            onComplexityChange={setSelectedComplexity}
            selectedGender={selectedGender}
            onGenderChange={setSelectedGender}
            selectedAgeRange={selectedAgeRange}
            onAgeRangeChange={setSelectedAgeRange}
            tags={allTags}
            selectedTags={selectedTags}
            onTagToggle={handleTagToggle}
          />

          <div className="space-y-6">
            {filtered.length === 0 ? (
              <div className="bg-surfaceContainer rounded-[1.5rem] p-10 border border-outlineGhost text-center">
                <p className="body-md text-onSurfaceVariant">No schemes match your current filters. Try adjusting them.</p>
              </div>
            ) : (
              filtered.map((result, i) => (
                <SchemeCard key={result.scheme.id} result={result} index={i} />
              ))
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
