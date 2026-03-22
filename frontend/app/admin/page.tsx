'use client';

import { useEffect, useMemo, useState } from 'react';

// === Types ===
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

// === Static Data ===
const STATIC_PAYLOAD: DashboardPayload = {
  schemes: [
    { id: '1', name: 'PM Awas Yojana (Urban)', category: 'Housing', state: 'All India', complexity: 'low', totalApplicants: 1820, updatedAt: '2024-12-15T09:00:00.000Z' },
    { id: '2', name: 'Skill India Mission', category: 'Education', state: 'All India', complexity: 'medium', totalApplicants: 940, updatedAt: '2024-12-11T09:00:00.000Z' },
    { id: '3', name: 'KALIA Yojana', category: 'Agriculture', state: 'Odisha', complexity: 'medium', totalApplicants: 640, updatedAt: '2024-12-05T09:00:00.000Z' },
    { id: '4', name: 'Ladli Laxmi Yojana', category: 'Women & Child', state: 'Madhya Pradesh', complexity: 'high', totalApplicants: 220, updatedAt: '2024-12-02T09:00:00.000Z' },
    { id: '5', name: 'Startup India Seed Fund', category: 'Entrepreneurship', state: 'All India', complexity: 'medium', totalApplicants: 410, updatedAt: '2024-11-28T09:00:00.000Z' }
  ],
  profiles: [
    { id: '101', name: 'Asha Singh', email: 'asha@test.com', state: 'MH', category: 'OBC', optedSchemes: 3, createdAt: '2024-10-04T10:00:00.000Z' },
    { id: '102', name: 'Raj Patel', email: 'raj@test.com', state: 'GJ', category: 'General', optedSchemes: 1, createdAt: '2024-09-21T10:00:00.000Z' },
    { id: '103', name: 'Maryam Khan', email: 'maryam@test.com', state: 'DL', category: 'EWS', optedSchemes: 2, createdAt: '2024-07-12T10:00:00.000Z' },
    { id: '104', name: 'Prakash Rao', email: 'prakash@test.com', state: 'TG', category: 'SC', optedSchemes: 4, createdAt: '2024-06-02T10:00:00.000Z' }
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
  
  // Notification States
  const [notifyLoading, setNotifyLoading] = useState(false);
  const [notifyRecLoading, setNotifyRecLoading] = useState(false);
  const [rowNotifyLoading, setRowNotifyLoading] = useState<Record<string, boolean>>({});
  const [notifyResult, setNotifyResult] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [stateFilter, setStateFilter] = useState('all');
  const [sortField, setSortField] = useState<SortField>('updatedAt');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

  const [growthData] = useState([1200, 1600, 1300, 2100, 3100, 2800, 3900, 5200, 6800, 8100, 9400, 12000, 15000, 18500]);
  const [schemeData] = useState([5, 5, 5, 6, 7, 8, 8, 10, 12, 12, 14, 15]);
  const [profileData] = useState([20, 30, 45, 40, 60, 80, 150, 210, 300, 450, 600, 850]);

  useEffect(() => {
    async function load() {
      try {
        const response = await fetch('/api/admin/summary');
        if (!response.ok) throw new Error('API down');
        const data = await response.json();
        setPayload(data);
        setNotice(null);
      } catch (err) {
        setPayload(STATIC_PAYLOAD);
        setNotice('Live data unavailable.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const triggerNotifyDispatch = async (endpoint: string, stateSetter: (val: boolean) => void, body?: any) => {
    stateSetter(true); 
    setNotifyResult(null);
    try {
      const res = await fetch(endpoint, { 
        method: 'POST', 
        headers: body ? { 'Content-Type': 'application/json' } : undefined,
        body: body ? JSON.stringify(body) : undefined 
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Error executing dispatch');
      setNotifyResult({ type: 'success', message: data.message || 'Dispatched successfully!' });
      setTimeout(() => setNotifyResult(null), 5000);
    } catch (err: any) {
      setNotifyResult({ type: 'error', message: err.message });
      setTimeout(() => setNotifyResult(null), 5000);
    } finally {
      stateSetter(false);
    }
  };

  const handleNotifyGlobal = () => triggerNotifyDispatch('/api/admin/notify', setNotifyLoading);
  const handleNotifyRecs = () => triggerNotifyDispatch('/api/admin/notify-recommendations', setNotifyRecLoading);
  
  const handleNotifyScheme = (schemeId: string) => {
    triggerNotifyDispatch('/api/admin/notify-new-scheme', (isLoading) => {
      setRowNotifyLoading(prev => ({ ...prev, [schemeId]: isLoading }));
    }, { schemeId });
  };

  const schemeCategories = useMemo(() => Array.from(new Set(payload.schemes.map(s => s.category))).sort(), [payload]);
  const schemeStates = useMemo(() => Array.from(new Set(payload.schemes.map(s => s.state))).sort(), [payload]);
  
  const filteredSchemes = useMemo(() => {
    let rows = [...payload.schemes];
    if (categoryFilter !== 'all') rows = rows.filter(s => s.category === categoryFilter);
    if (stateFilter !== 'all') rows = rows.filter(s => s.state === stateFilter);
    if (search.trim()) {
      const term = search.toLowerCase();
      rows = rows.filter(s => `${s.name} ${s.category} ${s.state}`.toLowerCase().includes(term));
    }
    rows.sort((a, b) => {
      const dir = sortDirection === 'asc' ? 1 : -1;
      if (sortField === 'totalApplicants') return dir * (Number(a[sortField]) - Number(b[sortField]));
      if (sortField === 'updatedAt') return dir * (new Date(a[sortField]).getTime() - new Date(b[sortField]).getTime());
      return dir * String(a[sortField]).localeCompare(String(b[sortField]));
    });
    return rows;
  }, [payload, categoryFilter, stateFilter, search, sortField, sortDirection]);

  const totalApplicants = useMemo(() => payload.schemes.reduce((sum, scheme) => sum + (scheme.totalApplicants || 0), 0), [payload]);
  const recentResidents = useMemo(() => [...payload.profiles].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 7), [payload]);

  const categoryBreakdown = useMemo(() => {
    const counts = new Map<string, number>();
    payload.schemes.forEach(s => counts.set(s.category, (counts.get(s.category) || 0) + 1));
    const data = Array.from(counts.entries()).map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);
    return { data, max: Math.max(...data.map(item => item.value), 1) };
  }, [payload]);

  const complexityBreakdown = useMemo(() => {
    const order: Record<string, number> = { low: 1, medium: 2, high: 3 };
    const counts = new Map<string, number>();
    payload.schemes.forEach(s => counts.set(s.complexity, (counts.get(s.complexity) || 0) + 1));
    const data = Array.from(counts.entries()).map(([label, value]) => ({ label, value })).sort((a, b) => (order[a.label] || 4) - (order[b.label] || 4));
    return { data, max: Math.max(...data.map(item => item.value), 1) };
  }, [payload]);

  const residentStateBreakdown = useMemo(() => {
    const counts = new Map<string, number>();
    payload.profiles.forEach(p => counts.set(p.state, (counts.get(p.state) || 0) + 1));
    const data = Array.from(counts.entries()).map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value).slice(0, 5);
    return { data, max: Math.max(...data.map(item => item.value), 1) };
  }, [payload]);

  const handleSortFieldChange = (value: SortField) => {
    if (value === sortField) setSortDirection(prev => (prev === 'asc' ? 'desc' : 'asc'));
    else { setSortField(value); setSortDirection(value === 'updatedAt' || value === 'totalApplicants' ? 'desc' : 'asc'); }
  };

  if (loading) {
    return (
      <section className="min-h-screen flex items-center justify-center bg-[#030816] relative overflow-hidden">
        <div className="absolute w-[800px] h-[800px] bg-primary/20 rounded-full blur-[150px] pointer-events-none animate-pulse duration-1000" />
        <div className="relative z-10 flex flex-col items-center gap-6">
          <div className="w-16 h-16 border-[3px] border-primary/20 border-t-primary rounded-full animate-spin" />
          <span className="tracking-[0.2em] uppercase text-xs font-bold text-primary animate-pulse">Initializing Data Stream...</span>
        </div>
      </section>
    );
  }

  return (
    <div className="relative min-h-screen pb-16 overflow-x-hidden bg-[#030816] text-[#e2e8f0] font-body selection:bg-primary/30 selection:text-white">
      <div className="fixed top-[0%] right-[0%] w-[1000px] h-[700px] bg-primary/[0.05] rounded-full blur-[200px] pointer-events-none" />
      <div className="fixed bottom-[0%] left-[-10%] w-[800px] h-[600px] bg-primary/[0.04] rounded-full blur-[150px] pointer-events-none" />
      
      <div className="fixed inset-0 bg-[url('https://transparenttextures.com/patterns/cubes.png')] opacity-[0.03] pointer-events-none mix-blend-overlay" />

      <div className="relative z-10 flex flex-col gap-8 max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <header className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between animate-slide-up mb-2">
          <div className="space-y-3">
            <h1 className="display-lg font-black tracking-tight text-white drop-shadow-md">
              Control <span className="text-primary opacity-90">Center</span>
            </h1>
            <p className="text-sm text-[#94a3b8] font-medium tracking-wide">Global scheme analytics, citizen engagement, and network impact.</p>
          </div>
          
          <div className="flex flex-col sm:flex-row items-center gap-4 relative z-50">
            {notifyResult && (
              <div className={`px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest animate-scale-in absolute -top-16 right-0 whitespace-nowrap shadow-[0_4px_24px_rgba(0,0,0,0.5)] border backdrop-blur-2xl ${notifyResult.type === 'success' ? 'bg-primary/10 text-primary border-primary/20' : 'bg-red-500/10 text-red-500 border-red-500/20'}`}>
                {notifyResult.message}
              </div>
            )}
            
            <div className="flex bg-white/[0.01] border border-white/[0.05] rounded-[1rem] p-1.5 backdrop-blur-md shadow-lg gap-2 overflow-hidden w-full sm:w-auto">
              <button onClick={handleNotifyRecs} title="Send specific recommendations only" disabled={notifyRecLoading || notifyLoading} className="group relative flex items-center justify-center gap-2 rounded-xl bg-transparent hover:bg-white/[0.04] px-5 py-2.5 transition-all text-[#94a3b8] hover:text-white active:scale-95 w-full sm:w-auto disabled:opacity-50">
                {notifyRecLoading ? (
                  <svg className="animate-spin h-4 w-4 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-primary/70 group-hover:text-primary transition-colors"><path d="m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72Z"/><path d="m14 7 3 3"/><path d="M5 6v4"/><path d="M19 14v4"/><path d="M10 2v2"/><path d="M7 8H3"/><path d="M21 16h-4"/><path d="M11 3H9"/></svg>
                )}
                <span className="text-xs font-bold tracking-widest uppercase">Target Recs</span>
              </button>
              
              <div className="w-[1px] bg-white/10 my-1 hidden sm:block" />

              <button onClick={handleNotifyGlobal} title="Send updates on tracked + new eligible + recommended schemes" disabled={notifyLoading || notifyRecLoading} className="group relative flex items-center justify-center gap-3 rounded-xl bg-primary/10 border border-primary/20 px-6 py-2.5 transition-all hover:bg-primary/20 hover:border-primary/50 hover:shadow-[0_0_20px_rgba(34,211,238,0.2)] active:scale-95 w-full sm:w-auto overflow-hidden disabled:opacity-50">
                <div className="absolute inset-0 bg-gradient-to-r from-primary/0 via-primary/10 to-primary/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
                {notifyLoading ? (
                  <svg className="animate-spin h-4 w-4 text-primary relative z-10" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-primary relative z-10"><path d="M22 17a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9.5C2 7 4 5 6.5 5H18c2.2 0 4 1.8 4 4v8Z"/><polyline points="15,9 18,9 18,11"/><path d="M5.5 5A2.5 2.5 0 0 1 8 7.5v0A2.5 2.5 0 0 1 5.5 10v0A2.5 2.5 0 0 1 3 7.5v0A2.5 2.5 0 0 1 5.5 5Z"/><path d="M12 11h.01"/><path d="M8 11h.01"/><path d="M16 15h.01"/></svg>
                )}
                <span className="text-xs font-bold text-white tracking-widest uppercase relative z-10">All Network</span>
              </button>
            </div>
          </div>
        </header>

        {notice && (
          <div className="rounded-xl border border-primary/20 bg-primary/[0.03] backdrop-blur-3xl px-5 py-3 text-xs font-bold text-primary tracking-widest uppercase flex items-center gap-3 animate-scale-in">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            {notice}
          </div>
        )}

        <section className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-slide-up" style={{ animationDelay: '100ms' }}>
          <StatCard label="Live Schemes" value={payload.schemes.length} trendData={schemeData} />
          <StatCard label="Citizen Profiles" value={payload.profiles.length} trendData={profileData} />
          <StatCard label="Total Reach" value={totalApplicants} trendData={growthData} />
        </section>

        <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 animate-slide-up" style={{ animationDelay: '200ms' }}>
          <div className="xl:col-span-8 bg-white/[0.015] backdrop-blur-2xl border border-white/[0.05] rounded-[2rem] p-6 shadow-[0_8px_32px_rgba(0,0,0,0.2)] hover:border-primary/20 transition-all duration-500 overflow-hidden relative">
            <div className="absolute bottom-0 left-0 w-full h-[50%] bg-gradient-to-t from-primary/5 to-transparent pointer-events-none" />
            <div className="relative z-10 h-full">
              <div className="flex items-center justify-between mb-8">
                 <h3 className="text-sm font-bold uppercase tracking-widest text-[#94a3b8] flex items-center gap-3">
                   <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
                   Platform Growth Index
                 </h3>
                 <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-primary shadow-[0_0_8px_rgba(34,211,238,0.8)] animate-pulse" />
                    <span className="text-xs font-semibold text-primary/70">Live Trajectory</span>
                 </div>
              </div>
              <BigTrendGraph data={growthData} />
            </div>
          </div>

          <div className="xl:col-span-4 bg-white/[0.015] backdrop-blur-2xl border border-white/[0.05] rounded-[2rem] p-6 shadow-[0_8px_32px_rgba(0,0,0,0.2)] hover:border-primary/20 transition-all duration-500 overflow-hidden relative">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-[80px] -mr-20 -mt-20 pointer-events-none" />
            <h3 className="text-sm font-bold uppercase tracking-widest text-[#94a3b8] flex items-center gap-3 mb-6 relative z-10">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>
              Demographics
            </h3>
            
            <div className="space-y-6 flex-1 relative z-10">
              <MetricBlock title="Category Mix" data={categoryBreakdown.data} max={categoryBreakdown.max} />
              <MetricBlock title="Top Regions" data={residentStateBreakdown.data} max={residentStateBreakdown.max} />
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 animate-slide-up" style={{ animationDelay: '300ms' }}>
          <div className="xl:col-span-8 bg-white/[0.015] backdrop-blur-2xl border border-white/[0.05] rounded-[2rem] p-6 shadow-[0_8px_32px_rgba(0,0,0,0.2)] hover:border-primary/20 transition-all duration-500 flex flex-col">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 mb-6">
              <h2 className="text-sm font-bold uppercase tracking-widest text-[#94a3b8] flex items-center gap-3">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg>
                Schemes Ledger
              </h2>
              
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <div className="relative group flex-1 sm:flex-none">
                  <svg xmlns="http://www.w3.org/2000/svg" className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94a3b8] group-focus-within:text-primary transition-colors" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                  <input type="search" placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} className="w-full sm:w-48 pl-9 pr-3 py-2 rounded-lg border border-white/10 bg-white/[0.03] text-xs font-semibold focus:outline-none focus:bg-white/[0.05] focus:border-primary/40 transition-all placeholder:text-[#94a3b8] text-white" />
                </div>
                <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)} className="w-28 sm:w-32 py-2 pl-3 pr-8 rounded-lg border border-white/10 bg-white/[0.03] text-xs font-semibold focus:outline-none focus:bg-white/[0.05] focus:border-primary/40 transition-all appearance-none cursor-pointer text-white" style={{ backgroundImage: `url("data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%2322d3ee%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right .75rem top 50%', backgroundSize: '.55rem auto' }}>
                  <option value="all" className="bg-[#030816] text-[#94a3b8]">All Sectors</option>
                  {schemeCategories.map(c => <option key={c} value={c} className="bg-[#030816] text-[#94a3b8]">{c}</option>)}
                </select>
              </div>
            </div>

            <div className="flex-1 overflow-x-auto rounded-[1rem] border border-white/5 bg-black/20">
               <table className="min-w-full text-left text-xs whitespace-nowrap">
                 <thead className="bg-[rgba(255,255,255,0.01)] border-b border-white/10 text-[#94a3b8]">
                   <tr>
                     {SORT_FIELDS.map((field) => (
                       <th key={field.value} className="py-2.5 px-4 font-bold uppercase tracking-wider cursor-pointer hover:text-white transition-colors group select-none" onClick={() => handleSortFieldChange(field.value)}>
                         <div className="flex items-center gap-1.5">
                           {field.label}
                           <span className={`transition-all ${sortField === field.value ? 'text-primary' : 'opacity-0 group-hover:opacity-30'}`}>
                             {sortField === field.value && sortDirection === 'desc' ? '▼' : '▲'}</span>
                         </div>
                       </th>
                     ))}
                     <th className="py-2.5 px-4 font-bold uppercase tracking-wider text-right">Action</th>
                   </tr>
                 </thead>
                 <tbody className="divide-y divide-white/5">
                   {filteredSchemes.map((scheme) => (
                     <tr key={scheme.id} className="hover:bg-white/[0.02] transition-colors group">
                       <td className="py-3 px-4 font-bold text-white group-hover:text-primary transition-colors">{scheme.name}</td>
                       <td className="py-3 px-4">
                          <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#94a3b8] group-hover:text-primary/70">{scheme.category}</span>
                       </td>
                       <td className="py-3 px-4 font-medium text-[#94a3b8]">{scheme.state}</td>
                       <td className="py-3 px-4 flex items-center gap-2">
                          <span className={`w-1.5 h-1.5 rounded-full ${scheme.complexity === 'high' ? 'bg-primary shadow-[0_0_8px_rgba(34,211,238,1)]' : scheme.complexity === 'medium' ? 'bg-primary/50' : 'bg-white/20'}`} />
                          <span className={`text-[10px] font-bold uppercase tracking-widest ${scheme.complexity === 'high' ? 'text-primary' : scheme.complexity === 'medium' ? 'text-primary/60' : 'text-[#94a3b8]'}`}>{scheme.complexity}</span>
                       </td>
                       <td className="py-3 px-4 font-bold text-white tabular-nums">{scheme.totalApplicants.toLocaleString()}</td>
                       <td className="py-3 px-4 font-medium text-[#94a3b8] tabular-nums">{new Date(scheme.updatedAt).toLocaleDateString(undefined, { month: 'short', day: '2-digit' })}</td>
                       <td className="py-3 px-4 text-right">
                         <button onClick={() => handleNotifyScheme(scheme.id)} disabled={rowNotifyLoading[scheme.id] || notifyLoading || notifyRecLoading} title={`Announce ${scheme.name} to eligible citizens`} className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white/5 hover:bg-primary/20 text-[#94a3b8] hover:text-primary transition-colors border border-white/5 hover:border-primary/30 outline-none hover:shadow-[0_0_12px_rgba(34,211,238,0.3)] disabled:opacity-50">
                           {rowNotifyLoading[scheme.id] ? (
                             <svg className="animate-spin h-3.5 w-3.5 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                           ) : (
                             <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>
                           )}
                         </button>
                       </td>
                     </tr>
                   ))}
                   {!filteredSchemes.length && (
                     <tr>
                       <td colSpan={7} className="py-12 text-center text-[#94a3b8]">
                         <span className="text-xs font-semibold uppercase tracking-widest border border-white/5 rounded-full px-4 py-2 bg-white/[0.02]">No records found.</span>
                       </td>
                     </tr>
                   )}
                 </tbody>
               </table>
            </div>
          </div>

          <div className="xl:col-span-4 bg-white/[0.015] backdrop-blur-2xl border border-white/[0.05] rounded-[2rem] p-6 shadow-[0_8px_32px_rgba(0,0,0,0.2)] hover:border-primary/20 transition-all duration-500 flex flex-col relative overflow-hidden">
            <div className="flex items-center justify-between mb-5 relative z-10">
              <h3 className="text-sm font-bold uppercase tracking-widest text-[#94a3b8] flex items-center gap-3">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/></svg>
                Active Onboarding
              </h3>
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary drop-shadow-[0_0_5px_rgba(34,211,238,1)]"></span>
              </span>
            </div>

            <div className="flex-1 pr-1 space-y-3 relative z-10">
              {recentResidents.map(profile => (
                <div key={profile.id} className="group flex items-center gap-4 p-3 rounded-2xl bg-white/[0.015] border border-white/[0.03] hover:border-primary/20 hover:bg-white/[0.04] transition-all duration-300">
                  <div className="w-10 h-10 rounded-full bg-black/40 border border-white/10 flex items-center justify-center shrink-0 group-hover:border-primary/40 transition-colors shadow-inner">
                    <span className="font-black text-primary text-sm tracking-tighter drop-shadow-md">{profile.name.charAt(0)}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-white text-xs truncate mb-0.5 group-hover:text-primary transition-colors">{profile.name}</p>
                    <p className="text-[10px] font-semibold text-[#94a3b8] uppercase tracking-wider truncate"><span className="text-primary/70">{profile.state}</span> • {profile.category}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}

// === Subcomponents ===

function BigTrendGraph({ data }: { data: number[] }) {
  const max = Math.max(...data, 1);
  const min = Math.min(...data, 0);
  const range = max - min || 1;
  const height = 180;
  const width = 800; 
  
  const points = data.map((val, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - ((val - min) / range) * height;
    return `${x},${y}`;
  }).join(' ');

  const areaPoints = `0,${height} ${points} ${width},${height}`;

  return (
    <div className="relative w-full h-[220px] flex flex-col justify-end">
      <svg viewBox={`0 -10 ${width} ${height + 20}`} preserveAspectRatio="none" className="w-full h-[180px] overflow-visible drop-shadow-[0_0_15px_rgba(34,211,238,0.3)]">
        <defs>
          <linearGradient id="heroGradient" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.4" />
            <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0.0" />
          </linearGradient>
          <linearGradient id="lineColor" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.3" />
            <stop offset="60%" stopColor="var(--color-primary)" stopOpacity="1" />
            <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="1" />
          </linearGradient>
        </defs>
        <polygon fill="url(#heroGradient)" points={areaPoints} className="transition-all duration-1000 origin-bottom" />
        <polyline fill="none" stroke="url(#lineColor)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" points={points} className="transition-all duration-1000" />
      </svg>
      <div className="flex justify-between items-center text-[10px] text-[#94a3b8]/60 font-bold uppercase tracking-widest pt-2 border-t border-white/[0.05] mt-2 px-1">
        <span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span><span>Jul</span><span>Aug</span><span>Sep</span><span>Oct</span><span>Nov</span><span>Dec</span>
      </div>
    </div>
  );
}

function StatCard({ label, value, trendData }: { label: string; value: number; trendData: number[] }) {
  return (
    <div className="relative overflow-hidden rounded-[2rem] bg-white/[0.015] backdrop-blur-2xl border border-white/[0.05] p-6 shadow-[0_8px_32px_rgba(0,0,0,0.2)] transition-all hover:-translate-y-1 hover:border-primary/30 duration-500 group flex flex-col justify-between h-32">
      <div className="absolute -right-8 -top-8 w-32 h-32 blur-[40px] rounded-full pointer-events-none transition-all duration-700 bg-primary opacity-10 group-hover:opacity-20 translate-x-4 mix-blend-screen" />
      <div className="flex items-start justify-between relative z-10 w-full h-full">
        <div className="flex flex-col">
           <p className="text-[10px] font-bold uppercase tracking-widest text-[#94a3b8] mb-1">{label}</p>
           <p className="text-4xl font-black text-white tracking-tighter drop-shadow-sm group-hover:text-primary transition-colors duration-300">{value.toLocaleString()}</p>
        </div>
        <div className="w-20 sm:w-24 mt-4">
           <Sparkline data={trendData} />
        </div>
      </div>
    </div>
  );
}

function Sparkline({ data }: { data: number[] }) {
  const max = Math.max(...data, 1);
  const min = Math.min(...data, 0);
  const range = max - min || 1;
  const height = 40;
  const width = 100;
  
  const points = data.map((val, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - ((val - min) / range) * height;
    return `${x},${y}`;
  }).join(' ');

  return (
    <div className="w-full h-8 opacity-70 group-hover:opacity-100 transition-all duration-500">
      <svg viewBox={`0 -5 ${width} ${height + 10}`} preserveAspectRatio="none" className="w-full h-full overflow-visible drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]">
        <polyline fill="none" stroke="var(--color-primary)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" points={points} />
      </svg>
    </div>
  );
}

function MetricBlock({ title, data, max }: { title: string; data: { label: string; value: number }[]; max: number }) {
  return (
    <div className="mb-5 last:mb-0">
      <p className="text-[10px] font-bold uppercase tracking-widest text-primary/70 mb-2.5 ml-1">{title}</p>
      <div className="space-y-2">
        {data.map((item, i) => {
          const w = max ? Math.max((item.value / max) * 100, 4) : 0;
          const bgOpacity = i === 0 ? 'bg-primary/40' : i === 1 ? 'bg-primary/25' : 'bg-primary/10';
          const innerShadow = i === 0 ? 'shadow-[inset_0_0_8px_rgba(34,211,238,0.4)]' : '';

          return (
            <div key={item.label} className="relative w-full h-7 rounded-lg bg-black/30 border border-white/[0.02] overflow-hidden group/bar transition-colors hover:border-white/10">
              <div className={`absolute top-0 left-0 h-full ${bgOpacity} ${innerShadow} group-hover/bar:bg-primary/50 transition-all duration-1000 ease-out`} style={{ width: `${w}%` }} />
              <div className="absolute inset-0 flex items-center justify-between px-3 text-[10px] font-bold z-10 w-full">
                 <span className="text-white drop-shadow-md truncate max-w-[70%]">{item.label}</span>
                 <span className="text-white drop-shadow-md tabular-nums font-black">{item.value}</span>
              </div>
            </div>
          );
        })}
        {!data.length && <p className="text-[#94a3b8] text-xs italic ml-1">No data available.</p>}
      </div>
    </div>
  );
}
