export default function DraftPage() {
  return (
    <section className="space-y-6 py-10">
      <header>
        <p className="text-sm uppercase tracking-wide text-civicBlue">Draft preview</p>
        <h1 className="text-3xl font-bold">Outreach copy preview</h1>
        <p className="text-slate-600">This space will visualize generated drafts for newsletters or SMS campaigns.</p>
      </header>
      <article className="rounded-xl border border-slate-200 bg-white p-6">
        <p className="text-sm uppercase tracking-wide text-slate-500">Sample draft</p>
        <p className="mt-2 text-lg">
          Dear Ananya, you might qualify for the Women Entrepreneur Fund. Submit the basic documents listed and our ops team will assist with the application.
        </p>
      </article>
    </section>
  );
}
