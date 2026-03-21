import Link from 'next/link';

const mockResults = [
  { id: 'scheme-001', name: 'Youth Skill Boost', score: 92 },
  { id: 'scheme-002', name: 'Women Entrepreneur Fund', score: 88 },
  { id: 'scheme-010', name: 'Family Nutrition Support', score: 80 }
];

export default function ResultsPage() {
  return (
    <section className="space-y-6 py-10">
      <header>
        <p className="text-sm uppercase tracking-wide text-civicBlue">Eligibility results</p>
        <h1 className="text-3xl font-bold">Ranked recommendations</h1>
        <p className="text-slate-600">Placeholder list that will later render API responses.</p>
      </header>
      <div className="space-y-3">
        {mockResults.map((item) => (
          <Link
            key={item.id}
            href={`/scheme?id=${item.id}`}
            className="flex items-center justify-between rounded-lg border border-slate-200 bg-white p-4"
          >
            <div>
              <p className="text-lg font-semibold">{item.name}</p>
              <p className="text-sm text-slate-500">{item.id}</p>
            </div>
            <span className="text-2xl font-bold text-civicBlue">{item.score}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
