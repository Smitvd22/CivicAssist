export default function WorkspacePage() {
  return (
    <section className="space-y-6 py-10">
      <header className="space-y-2">
        <p className="text-sm uppercase tracking-wide text-civicBlue">Workspace</p>
        <h1 className="text-4xl font-bold">CivicAssist control room</h1>
        <p className="text-slate-600">
          Welcome back! This placeholder view represents the authenticated area. Wire up dashboards, assignments, and
          collaboration tools here once Supabase sessions are fully integrated across clients.
        </p>
      </header>
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <p className="text-lg font-semibold">Next up</p>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-slate-600">
          <li>Surface live eligibility run history for your tenant.</li>
          <li>Embed a link back to the mobile field reports.</li>
          <li>Display Supabase user data to confirm the session payload.</li>
        </ul>
      </div>
    </section>
  );
}
