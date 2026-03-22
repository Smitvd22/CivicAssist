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
  return <button onClick={onClick} className={`chip !text-xs !py-1.5 !px-3 ${active ? 'chip-on' : 'chip-off'}`}>{label}</button>;
}

function CollapsibleChipGroup({ items, selected, onSelect, isMulti }: { items: string[]; selected: string | string[]; onSelect: (item: string) => void; isMulti?: boolean }) {
  const [showAll, setShowAll] = useState(false);
  const visible = showAll ? items : items.slice(0, INITIAL_VISIBLE);
  const hidden = items.length - INITIAL_VISIBLE;

  return (
    <div className="flex flex-wrap gap-1.5">
      {visible.map(item => (
        <FilterChip key={item} label={item} active={isMulti ? (selected as string[]).includes(item) : selected === item} onClick={() => onSelect(item)} />
      ))}
      {hidden > 0 && (
        <button onClick={() => setShowAll(!showAll)} className="text-primary text-xs font-semibold px-2 py-1 hover:underline">
          {showAll ? 'Less' : `+${hidden}`}
        </button>
      )}
    </div>
  );
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><label className="label-text block mb-2">{label}</label>{children}</div>;
}

export default function FilterSidebar({ categories, selectedCategory, onCategoryChange, selectedComplexity, onComplexityChange, selectedGender, onGenderChange, selectedAgeRange, onAgeRangeChange, tags, selectedTags, onTagToggle }: FilterSidebarProps) {
  return (
    <div className="card p-5 lg:sticky lg:top-16 max-h-[calc(100vh-5rem)] overflow-y-auto">
      <h3 className="headline-sm mb-5">Filters</h3>
      <div className="space-y-5">
        <Section label="Category">
          <CollapsibleChipGroup items={['All', ...categories]} selected={selectedCategory} onSelect={onCategoryChange} />
        </Section>
        {tags.length > 0 && (
          <Section label="Tags">
            <CollapsibleChipGroup items={tags} selected={selectedTags} onSelect={onTagToggle} isMulti />
          </Section>
        )}
        <Section label="Gender">
          <div className="flex flex-wrap gap-1.5">{GENDER_OPTIONS.map(g => <FilterChip key={g} label={g} active={selectedGender === g} onClick={() => onGenderChange(g)} />)}</div>
        </Section>
        <Section label="Target Age">
          <div className="flex flex-wrap gap-1.5">{AGE_RANGES.map(r => <FilterChip key={r} label={r} active={selectedAgeRange === r} onClick={() => onAgeRangeChange(r)} />)}</div>
        </Section>
        <Section label="Complexity">
          <div className="flex flex-wrap gap-1.5">{COMPLEXITY_OPTIONS.map(l => <FilterChip key={l} label={l} active={selectedComplexity === l} onClick={() => onComplexityChange(l)} />)}</div>
        </Section>
      </div>
    </div>
  );
}
