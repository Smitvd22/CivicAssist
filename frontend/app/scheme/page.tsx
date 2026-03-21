export default function SchemeDetailPage() {
  const sampleScheme = {
    name: 'Women Entrepreneur Fund',
    applicationComplexity: 'medium',
    benefits: 'Grant up to $10,000 with mentorship',
    requiredDocuments: ['Business Plan', 'Bank Statement']
  };

  return (
    <section className="space-y-6 py-10">
      <header className="space-y-2">
        <p className="text-sm uppercase tracking-wide text-civicBlue">Scheme detail</p>
        <h1 className="text-3xl font-bold">{sampleScheme.name}</h1>
        <p className="text-slate-600">This is a placeholder view; data will come from the backend soon.</p>
      </header>
      <article className="grid gap-4 rounded-xl border border-slate-200 bg-white p-6">
        <div>
          <p className="text-xs uppercase tracking-wide text-slate-500">Benefits</p>
          <p className="text-lg">{sampleScheme.benefits}</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wide text-slate-500">Application complexity</p>
          <p className="font-semibold capitalize">{sampleScheme.applicationComplexity}</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wide text-slate-500">Required documents</p>
          <ul className="list-disc pl-5">
            {sampleScheme.requiredDocuments.map((doc) => (
              <li key={doc}>{doc}</li>
            ))}
          </ul>
        </div>
      </article>
    </section>
  );
}
