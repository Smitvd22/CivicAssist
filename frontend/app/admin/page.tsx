'use client';

import { useEffect, useMemo, useState } from 'react';

type AdminScheme = {
  id: string;
  name: string;
  category: string;
  state: string;
  complexity: string;
  totalApplicants: number;
  updatedAt: string;
};

type AdminProfile = {
  id: string;
  name: string;
  email: string;
  state: string;
  category: string;
  optedSchemes: number;
  createdAt: string;
};

type DashboardPayload = {
  schemes: AdminScheme[];
  profiles: AdminProfile[];
  source: 'static' | 'api';
  message?: string;
};

type SortField = 'name' | 'state' | 'category' | 'complexity' | 'totalApplicants' | 'updatedAt';

type SortDirection = 'asc' | 'desc';

const STATIC_PAYLOAD: DashboardPayload = {
  schemes: [
    {
      id: 'pmay-urban',
      name: 'PM Awas Yojana (Urban)',
      category: 'Housing',
      state: 'All India',
      complexity: 'low',
      totalApplicants: 1820,
      updatedAt: '2024-12-15T09:00:00.000Z'
    },
    {
      id: 'skill-india',
      name: 'Skill India Mission',
      category: 'Education',
      state: 'All India',
      complexity: 'medium',
      totalApplicants: 940,
      updatedAt: '2024-12-11T09:00:00.000Z'
    },
    {
      id: 'kalia',
      name: 'KALIA Yojana',
      category: 'Agriculture',
      state: 'Odisha',
      complexity: 'medium',
      totalApplicants: 640,
      updatedAt: '2024-12-05T09:00:00.000Z'
    },
    {
      id: 'ladli-laxmi',
      name: 'Ladli Laxmi Yojana',
      category: 'Women & Child',
      state: 'Madhya Pradesh',
      complexity: 'high',
      totalApplicants: 220,
      updatedAt: '2024-12-02T09:00:00.000Z'
    },
    {
      id: 'startup-india',
      name: 'Startup India Seed Fund',
      category: 'Entrepreneurship',
      state: 'All India',
      complexity: 'medium',
      totalApplicants: 410,
      updatedAt: '2024-11-28T09:00:00.000Z'
    }
  ],
  profiles: [
    {
      id: 'usr-101',
      name: 'Asha Singh',
      email: 'asha@example.com',
      state: 'Maharashtra',
      category: 'OBC',
      optedSchemes: 3,
      createdAt: '2024-10-04T10:00:00.000Z'
    },
    {
      id: 'usr-102',
      name: 'Raj Patel',
      email: 'raj@example.com',
      state: 'Gujarat',
      category: 'General',
      optedSchemes: 1,
      createdAt: '2024-09-21T10:00:00.000Z'
    },
    {
      id: 'usr-103',
      name: 'Maryam Khan',
      email: 'maryam@example.com',
      state: 'Delhi',
      category: 'EWS',
      optedSchemes: 2,
      createdAt: '2024-07-12T10:00:00.000Z'
    },
    {
      id: 'usr-104',
      name: 'Prakash Rao',
      email: 'prakash@example.com',
      state: 'Telangana',
      category: 'SC',
      optedSchemes: 4,
      createdAt: '2024-06-02T10:00:00.000Z'
    }
  ],
  source: 'static',
  message: 'Sample snapshot. Connect APIs to make this live.'
};

const SORT_FIELDS: { label: string; value: SortField }[] = [
  { label: 'Recently Updated', value: 'updatedAt' },
  { label: 'Applicants', value: 'totalApplicants' },
  { label: 'Scheme Name', value: 'name' },
  { label: 'Category', value: 'category' },
  { label: 'State', value: 'state' },
  { label: 'Complexity', value: 'complexity' }
];

export default function AdminDashboardPage() {
  const [payload, setPayload] = useState<DashboardPayload>(STATIC_PAYLOAD);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>('Loading live data...');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [stateFilter, setStateFilter] = useState('all');
  const [sortField, setSortField] = useState<SortField>('updatedAt');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

  useEffect(() => {
    async function load() {
      try {
        const response = await fetch('/api/admin/summary');
        if (!response.ok) throw new Error('Unable to fetch admin snapshot');
        const data = (await response.json()) as DashboardPayload;
        setPayload(data);
        setNotice(null);
      } catch (err) {
        setPayload(STATIC_PAYLOAD);
        setNotice('Live data unavailable. Showing static snapshot.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const schemeCategories = useMemo(() => {
    const tracker = new Set<string>();
    payload.schemes.forEach(s => tracker.add(s.category));
    return Array.from(tracker).sort();
  }, [payload]);

  const schemeStates = useMemo(() => {
    const tracker = new Set<string>();
    payload.schemes.forEach(s => tracker.add(s.state));
    return Array.from(tracker).sort();
  }, [payload]);

  const filteredSchemes = useMemo(() => {
    let rows = [...payload.schemes];

    if (categoryFilter !== 'all') {
      rows = rows.filter(s => s.category === categoryFilter);
    }
    if (stateFilter !== 'all') {
      rows = rows.filter(s => s.state === stateFilter);
    }
    if (search.trim()) {
      const term = search.toLowerCase();
      rows = rows.filter(s => `${s.name} ${s.category} ${s.state}`.toLowerCase().includes(term));
    }

    rows.sort((a, b) => {
      const dir = sortDirection === 'asc' ? 1 : -1;
      const aValue = a[sortField];
      const bValue = b[sortField];

      if (sortField === 'totalApplicants') {
        return dir * (Number(aValue) - Number(bValue));
      }
      if (sortField === 'updatedAt') {
        return dir * (new Date(aValue).getTime() - new Date(bValue).getTime());
      }
      return dir * String(aValue).localeCompare(String(bValue));
    });

    return rows;
  }, [payload, categoryFilter, stateFilter, search, sortField, sortDirection]);

  const totalApplicants = useMemo(() => {
    return payload.schemes.reduce((sum, scheme) => sum + (scheme.totalApplicants || 0), 0);
  }, [payload]);

  const recentResidents = useMemo(() => {
    return [...payload.profiles]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 6);
  }, [payload]);

  const categoryBreakdown = useMemo(() => {
    const counts = new Map<string, number>();
    payload.schemes.forEach(s => counts.set(s.category, (counts.get(s.category) || 0) + 1));
    const data = Array.from(counts.entries())
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value);
    const max = Math.max(...data.map(item => item.value), 1);
    return { data, max };
  }, [payload]);

  const complexityBreakdown = useMemo(() => {
    const order: Record<string, number> = { low: 1, medium: 2, high: 3 };
    const counts = new Map<string, number>();
    payload.schemes.forEach(s => counts.set(s.complexity, (counts.get(s.complexity) || 0) + 1));
    const data = Array.from(counts.entries())
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => (order[a.label] || 4) - (order[b.label] || 4));
    const max = Math.max(...data.map(item => item.value), 1);
    return { data, max };
  }, [payload]);

  const residentStateBreakdown = useMemo(() => {
    const counts = new Map<string, number>();
    payload.profiles.forEach(profile => counts.set(profile.state, (counts.get(profile.state) || 0) + 1));
    const data = Array.from(counts.entries())
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 4);
    const max = Math.max(...data.map(item => item.value), 1);
    return { data, max };
  }, [payload]);

  const analysisHighlights = useMemo(() => {
    const topScheme = [...payload.schemes].sort((a, b) => b.totalApplicants - a.totalApplicants)[0];
    const topResidentState = residentStateBreakdown.data[0];
    const highComplexityShare = payload.schemes.filter(s => s.complexity === 'high').length;
    const highComplexityPercent = Math.round((highComplexityShare / payload.schemes.length) * 100) || 0;
    return [
      topScheme
        ? `${topScheme.name} drives the highest interest with ${topScheme.totalApplicants.toLocaleString()} applicants.`
        : 'No high-performing scheme data available.',
      topResidentState
        ? `${topResidentState.label} residents are the most engaged group right now.`
        : 'Resident engagement data is limited — consider syncing latest profiles.',
      highComplexityPercent
        ? `${highComplexityPercent}% of listed schemes require heavy documentation. Flag these for dedicated support.`
        : 'Complexity mix unavailable in this snapshot.'
    ];
  }, [payload, residentStateBreakdown]);

  const handleSortFieldChange = (value: SortField) => {
    if (value === sortField) {
      setSortDirection(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(value);
      setSortDirection(value === 'updatedAt' || value === 'totalApplicants' ? 'desc' : 'asc');
    }
  };

  if (loading) {
    return (
      <section className="min-h-[60vh] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-onSurfaceVariant">
          <div className="w-10 h-10 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <span>Preparing admin dashboard...</span>
        </div>
      </section>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <header>
        <p className="label-text text-primary mb-1">Control Room</p>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="headline-lg">Admin Dashboard</h1>
            <p className="text-onSurfaceVariant text-sm">Monitor schemes, residents, and engagement in a single glance.</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-onSurfaceVariant">Logged in as</p>
            <p className="text-sm font-semibold text-onSurface">Admin (auto authenticated)</p>
          </div>
        </div>
        {(notice || payload.message) && (
          <div className="mt-4 rounded-2xl border border-outlineGhost bg-surfaceContainerLow px-4 py-3 text-sm text-onSurfaceVariant">
            <p>{notice || payload.message}</p>
          </div>
        )}
      </header>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <SummaryCard label="Active Schemes" value={payload.schemes.length} detail="Currently being tracked" />
        <SummaryCard label="Residents" value={payload.profiles.length} detail="Profiles synced" />
        <SummaryCard label="Applicants" value={totalApplicants} detail={`Source: ${payload.source || 'static'}`} />
      </section>

      <section className="bg-surfaceContainerLow rounded-2xl border border-outlineGhost p-6">
        <div className="flex flex-col gap-2 mb-5">
          <h2 className="headline-sm">Observations & Analysis</h2>
          <p className="text-onSurfaceVariant text-sm">Quick visuals to understand traction and workload.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          <div>
            <p className="text-xs uppercase tracking-wide text-onSurfaceVariant mb-3">Category mix</p>
            <div className="space-y-3">
              {categoryBreakdown.data.map(item => (
                <InsightBar key={item.label} label={item.label} value={item.value} max={categoryBreakdown.max} accent="primary" />
              ))}
              {!categoryBreakdown.data.length && <p className="text-onSurfaceVariant text-sm">No category data.</p>}
            </div>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-onSurfaceVariant mb-3">Complexity distribution</p>
            <div className="space-y-3">
              {complexityBreakdown.data.map(item => (
                <InsightBar key={item.label} label={item.label} value={item.value} max={complexityBreakdown.max} accent="secondary" />
              ))}
              {!complexityBreakdown.data.length && <p className="text-onSurfaceVariant text-sm">No complexity labels yet.</p>}
            </div>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-onSurfaceVariant mb-3">Resident hotspots</p>
            <div className="space-y-3">
              {residentStateBreakdown.data.map(item => (
                <InsightBar key={item.label} label={item.label} value={item.value} max={residentStateBreakdown.max} accent="tertiary" />
              ))}
              {!residentStateBreakdown.data.length && <p className="text-onSurfaceVariant text-sm">Add resident data to see hotspots.</p>}
            </div>
          </div>
        </div>
        <div className="mt-6 rounded-2xl border border-outlineGhost bg-surfaceContainerHigh p-4">
          <h3 className="text-sm font-semibold text-onSurface mb-3">Analyst Notes</h3>
          <ul className="list-disc pl-5 space-y-2 text-sm text-onSurfaceVariant">
            {analysisHighlights.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-surfaceContainerLow rounded-2xl border border-outlineGhost p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between mb-6">
          <div>
            <h2 className="headline-sm">Schemes Overview</h2>
            <p className="text-onSurfaceVariant text-sm">Filter and sort to plan outreach.</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="search"
              placeholder="Search schemes"
              value={search}
              onChange={event => setSearch(event.target.value)}
              className="px-4 py-2 rounded-full border border-outlineVariant bg-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <select
              value={categoryFilter}
              onChange={event => setCategoryFilter(event.target.value)}
              className="px-4 py-2 rounded-full border border-outlineVariant bg-surface text-sm"
            >
              <option value="all">All categories</option>
              {schemeCategories.map(category => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
            <select
              value={stateFilter}
              onChange={event => setStateFilter(event.target.value)}
              className="px-4 py-2 rounded-full border border-outlineVariant bg-surface text-sm"
            >
              <option value="all">All states</option>
              {schemeStates.map(state => (
                <option key={state} value={state}>
                  {state}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-left text-onSurfaceVariant">
                {SORT_FIELDS.map(field => (
                  <th key={field.value} className="py-3 font-medium cursor-pointer select-none" onClick={() => handleSortFieldChange(field.value)}>
                    <div className="flex items-center gap-2">
                      <span>{field.label}</span>
                      {sortField === field.value && <SortIndicator direction={sortDirection} />}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredSchemes.map(scheme => (
                <tr key={scheme.id} className="border-t border-outlineGhost/40 hover:bg-surfaceContainerHigh">
                  <td className="py-3 font-medium text-onSurface">{scheme.name}</td>
                  <td className="py-3 text-onSurfaceVariant">{scheme.category}</td>
                  <td className="py-3 text-onSurfaceVariant">{scheme.state}</td>
                  <td className="py-3 text-onSurfaceVariant capitalize">{scheme.complexity}</td>
                  <td className="py-3 text-onSurfaceVariant">{scheme.totalApplicants.toLocaleString()}</td>
                  <td className="py-3 text-onSurfaceVariant">{new Date(scheme.updatedAt).toLocaleDateString()}</td>
                </tr>
              ))}
              {!filteredSchemes.length && (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-onSurfaceVariant">
                    No schemes match the current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="bg-surfaceContainerLow rounded-2xl border border-outlineGhost p-6">
        <div className="flex flex-col gap-1 mb-4">
          <h2 className="headline-sm">Recently Active Residents</h2>
          <p className="text-onSurfaceVariant text-sm">Auto-approved admin view</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {recentResidents.map(profile => (
            <article key={profile.id} className="border border-outlineGhost rounded-2xl p-4 bg-surface">
              <header className="mb-2">
                <h3 className="font-semibold text-onSurface">{profile.name}</h3>
                <p className="text-xs text-onSurfaceVariant">{profile.email}</p>
              </header>
              <dl className="text-sm text-onSurfaceVariant grid grid-cols-2 gap-y-1">
                <dt>State</dt>
                <dd className="text-onSurface text-right">{profile.state}</dd>
                <dt>Category</dt>
                <dd className="text-onSurface text-right">{profile.category}</dd>
                <dt>Opted Schemes</dt>
                <dd className="text-onSurface text-right">{profile.optedSchemes}</dd>
                <dt>Joined</dt>
                <dd className="text-onSurface text-right">{new Date(profile.createdAt).toLocaleDateString()}</dd>
              </dl>
            </article>
          ))}
          {!recentResidents.length && (
            <p className="text-onSurfaceVariant text-sm">No resident profiles available.</p>
          )}
        </div>
      </section>
    </div>
  );
}

function SummaryCard({ label, value, detail }: { label: string; value: number; detail: string }) {
  return (
    <div className="rounded-2xl border border-outlineGhost bg-surfaceContainerLow p-4">
      <p className="text-xs uppercase tracking-wide text-onSurfaceVariant mb-1">{label}</p>
      <p className="text-3xl font-semibold text-onSurface">{value.toLocaleString()}</p>
      <p className="text-xs text-onSurfaceVariant mt-1">{detail}</p>
    </div>
  );
}

function SortIndicator({ direction }: { direction: SortDirection }) {
  return <span className="text-xs text-primary">{direction === 'asc' ? '▲' : '▼'}</span>;
}

function InsightBar({ label, value, max, accent }: { label: string; value: number; max: number; accent: 'primary' | 'secondary' | 'tertiary' }) {
  const width = max ? Math.max((value / max) * 100, 4) : 0;
  const accentColor =
    accent === 'secondary'
      ? 'var(--color-secondary)'
      : accent === 'tertiary'
        ? 'var(--color-secondary-container)'
        : 'var(--color-primary)';

  return (
    <div>
      <div className="flex items-center justify-between text-xs text-onSurface mb-1">
        <span>{label}</span>
        <span>{value}</span>
      </div>
      <div className="h-2 rounded-full bg-outlineVariant/30">
        <div className="h-2 rounded-full" style={{ width: `${width}%`, backgroundColor: accentColor }}></div>
      </div>
    </div>
  );
}
