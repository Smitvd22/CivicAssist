'use client';

import { useState } from 'react';

interface FilterSidebarProps {
  categories: string[];
  selectedCategory: string;
  onCategoryChange: (cat: string) => void;
  showEligibleOnly: boolean;
  onEligibleToggle: (val: boolean) => void;
  selectedComplexity: string;
  onComplexityChange: (level: string) => void;
  selectedGender: string;
  onGenderChange: (g: string) => void;
  selectedAgeRange: string;
  onAgeRangeChange: (r: string) => void;
}

const AGE_RANGES = ['All', '1-10', '11-20', '21-40', '41-60', '60+'];
const GENDER_OPTIONS = ['All', 'Male', 'Female'];
const COMPLEXITY_OPTIONS = ['All', 'Low', 'Medium', 'High'];

export default function FilterSidebar({
  categories,
  selectedCategory,
  onCategoryChange,
  showEligibleOnly,
  onEligibleToggle,
  selectedComplexity,
  onComplexityChange,
  selectedGender,
  onGenderChange,
  selectedAgeRange,
  onAgeRangeChange,
}: FilterSidebarProps) {
  const [expanded, setExpanded] = useState(true);

  return (
    <div className="bg-surfaceContainer p-8 rounded-[1.5rem] sticky top-12 border border-outlineGhost shadow-[inset_0_0_40px_rgba(0,0,0,0.2)]">
      <div className="flex items-center justify-between mb-8">
        <h3 className="headline-sm">Filters</h3>
        <button
          onClick={() => setExpanded(!expanded)}
          className="lg:hidden text-onSurfaceVariant text-sm font-body"
        >
          {expanded ? 'Hide' : 'Show'}
        </button>
      </div>

      <div className={`${expanded ? 'block' : 'hidden lg:block'} space-y-7`}>
        {/* Category */}
        <div>
          <label className="label-text block mb-3">Category</label>
          <div className="flex flex-wrap gap-2">
            {['All', ...categories].map(cat => (
              <button
                key={cat}
                onClick={() => onCategoryChange(cat)}
                className={`border border-transparent rounded-full px-4 py-2 font-body text-xs font-medium transition-all duration-300 ${
                  selectedCategory === cat
                    ? 'bg-primary text-onPrimary shadow-[0_0_15px_rgba(68,216,241,0.25)] border-white/10'
                    : 'bg-surfaceContainerHigh text-onSurface hover:bg-surfaceContainerHighest'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Eligible Only Toggle */}
        <div>
          <label className="label-text block mb-3">Eligibility</label>
          <button
            onClick={() => onEligibleToggle(!showEligibleOnly)}
            className={`w-full rounded-full px-4 py-2.5 font-body text-sm font-medium transition-all duration-300 border ${
              showEligibleOnly
                ? 'bg-primary text-onPrimary border-primary/30'
                : 'bg-surfaceContainerHigh text-onSurface border-transparent hover:bg-surfaceContainerHighest'
            }`}
          >
            {showEligibleOnly ? '✓ Eligible Only' : 'Show All'}
          </button>
        </div>

        {/* Gender Filter */}
        <div>
          <label className="label-text block mb-3">Gender</label>
          <div className="flex flex-wrap gap-2">
            {GENDER_OPTIONS.map(g => (
              <button
                key={g}
                onClick={() => onGenderChange(g)}
                className={`border border-transparent rounded-full px-4 py-2 font-body text-xs font-medium transition-all duration-300 ${
                  selectedGender === g
                    ? 'bg-primary text-onPrimary shadow-[0_0_15px_rgba(68,216,241,0.25)] border-white/10'
                    : 'bg-surfaceContainerHigh text-onSurface hover:bg-surfaceContainerHighest'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        {/* Age Range Filter */}
        <div>
          <label className="label-text block mb-3">Target Age</label>
          <div className="flex flex-wrap gap-2">
            {AGE_RANGES.map(r => (
              <button
                key={r}
                onClick={() => onAgeRangeChange(r)}
                className={`border border-transparent rounded-full px-4 py-2 font-body text-xs font-medium transition-all duration-300 ${
                  selectedAgeRange === r
                    ? 'bg-primary text-onPrimary shadow-[0_0_15px_rgba(68,216,241,0.25)] border-white/10'
                    : 'bg-surfaceContainerHigh text-onSurface hover:bg-surfaceContainerHighest'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        {/* Complexity */}
        <div>
          <label className="label-text block mb-3">Complexity</label>
          <div className="flex flex-wrap gap-2">
            {COMPLEXITY_OPTIONS.map(level => (
              <button
                key={level}
                onClick={() => onComplexityChange(level)}
                className={`border border-transparent rounded-full px-4 py-2 font-body text-xs font-medium transition-all duration-300 ${
                  selectedComplexity === level
                    ? 'bg-primary text-onPrimary shadow-[0_0_15px_rgba(68,216,241,0.25)] border-white/10'
                    : 'bg-surfaceContainerHigh text-onSurface hover:bg-surfaceContainerHighest'
                }`}
              >
                {level === 'All' ? 'All' : level}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
