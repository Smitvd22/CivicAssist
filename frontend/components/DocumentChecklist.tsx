'use client';

import { useState } from 'react';

interface DocumentChecklistProps {
  documents: string[];
}

export default function DocumentChecklist({ documents }: DocumentChecklistProps) {
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  const toggle = (doc: string) => {
    setChecked(prev => ({ ...prev, [doc]: !prev[doc] }));
  };

  const total = documents.length;
  const done = Object.values(checked).filter(Boolean).length;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <span className="label-text">Documents Required</span>
        <span className="text-xs font-body text-primary">
          {done}/{total} ready
        </span>
      </div>
      <div className="space-y-2">
        {documents.map(doc => (
          <button
            key={doc}
            onClick={() => toggle(doc)}
            className={`w-full flex items-center gap-4 py-3 px-4 rounded-xl text-left transition-all duration-300 ${
              checked[doc]
                ? 'bg-primary/10 border border-primary/20'
                : 'bg-transparent hover:bg-white/5 border border-transparent'
            }`}
          >
            <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-all ${
              checked[doc]
                ? 'bg-primary border-primary text-onPrimary'
                : 'border-outlineVariant'
            }`}>
              {checked[doc] && <span className="text-xs">✓</span>}
            </div>
            <span className={`body-sm ${checked[doc] ? 'text-onSurface' : 'text-onSurfaceVariant'}`}>
              {doc}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
