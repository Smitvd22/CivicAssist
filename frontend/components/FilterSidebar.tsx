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
  tags: string[];
  selectedTags: string[];
  onTagToggle: (tag: string) => void;
}

const AGE_RANGES = ['All', '1-10', '11-20', '21-40', '41-60', '60+'];
const GENDER_OPTIONS = ['All', 'Male', 'Female'];
const COMPLEXITY_OPTIONS = ['All', 'Low', 'Medium', 'High'];

const INITIAL_VISIBLE = 4;

function FilterChip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`border border-transparent rounded-full px-4 py-2 font-body text-xs font-medium transition-all duration-300 ${
        active
          ? 'bg-primary text-onPrimary shadow-[0_0_15px_rgba(68,216,241,0.25)] border-white/10'
          : 'bg-surfaceContainerHigh text-onSurface hover:bg-surfaceContainerHighest'
      }`}
    >
      {label}
    </button>
  );
}

function CollapsibleChipGroup({
  items,
  selected,
  onSelect,
  isMulti = false,
}: {
  items: string[];
  selected: string | string[];
  onSelect: (item: string) => void;
  isMulti?: boolean;
}) {
  const [showAll, setShowAll] = useState(false);
  const visible = showAll ? items : items.slice(0, INITIAL_VISIBLE);
  const hiddenCount = items.length - INITIAL_VISIBLE;

  return (
    <div className="flex flex-wrap gap-2">
      {visible.map(item => (
        <FilterChip
          key={item}
          label={item}
          active={isMulti ? (selected as string[]).includes(item) : selected === item}
          onClick={() => onSelect(item)}
        />
      ))}
      {hiddenCount > 0 && (
        <button
          onClick={() => setShowAll(!showAll)}
          className="rounded-full px-4 py-2 font-body text-xs font-medium text-primary border border-primary/20 hover:bg-primary/10 transition-all"
        >
          {showAll ? 'Show Less' : `+${hiddenCount} More`}
        </button>
      )}
    </div>
  );
}

export default function FilterSidebar({
  categories,
  selectedCategory,
  onCategoryChange,
  selectedComplexity,
  onComplexityChange,
  selectedGender,
  onGenderChange,
  selectedAgeRange,
  onAgeRangeChange,
  tags,
  selectedTags,
  onTagToggle,
}: FilterSidebarProps) {
  return (
    <div className="bg-surfaceContainer p-6 rounded-[1.5rem] border border-outlineGhost shadow-[inset_0_0_40px_rgba(0,0,0,0.2)] max-h-[calc(100vh-6rem)] overflow-y-auto lg:sticky lg:top-12 scrollbar-thin">
      <h3 className="headline-sm mb-6">Filters</h3>

      <div className="space-y-6">
        {/* Category */}
        <div>
          <label className="label-text block mb-2.5">Category</label>
          <CollapsibleChipGroup
            items={['All', ...categories]}
            selected={selectedCategory}
            onSelect={onCategoryChange}
          />
        </div>

        {/* Tags */}
        {tags.length > 0 && (
          <div>
            <label className="label-text block mb-2.5">Tags</label>
            <CollapsibleChipGroup
              items={tags}
              selected={selectedTags}
              onSelect={onTagToggle}
              isMulti
            />
          </div>
        )}

        {/* Gender */}
        <div>
          <label className="label-text block mb-2.5">Gender</label>
          <div className="flex flex-wrap gap-2">
            {GENDER_OPTIONS.map(g => (
              <FilterChip key={g} label={g} active={selectedGender === g} onClick={() => onGenderChange(g)} />
            ))}
          </div>
        </div>

        {/* Age Range */}
        <div>
          <label className="label-text block mb-2.5">Target Age</label>
          <div className="flex flex-wrap gap-2">
            {AGE_RANGES.map(r => (
              <FilterChip key={r} label={r} active={selectedAgeRange === r} onClick={() => onAgeRangeChange(r)} />
            ))}
          </div>
        </div>

        {/* Complexity */}
        <div>
          <label className="label-text block mb-2.5">Complexity</label>
          <div className="flex flex-wrap gap-2">
            {COMPLEXITY_OPTIONS.map(level => (
              <FilterChip key={level} label={level} active={selectedComplexity === level} onClick={() => onComplexityChange(level)} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
