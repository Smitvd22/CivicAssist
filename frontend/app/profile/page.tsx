export default function ProfilePage() {
  return (
    <section className="space-y-6 py-10">
      <div>
        <p className="text-sm uppercase tracking-wide text-civicBlue">Resident profile</p>
        <h1 className="text-3xl font-bold">Profile intake form</h1>
        <p className="text-slate-600">Wireframe UI for capturing demographic, income, and occupation details.</p>
      </div>
      <form className="grid gap-4 rounded-xl border border-dashed border-slate-300 bg-white p-6">
        <div className="grid gap-1">
          <label htmlFor="age" className="text-sm font-medium">Age</label>
          <input id="age" placeholder="e.g. 28" className="rounded-md border px-3 py-2" />
        </div>
        <div className="grid gap-1">
          <label htmlFor="state" className="text-sm font-medium">State</label>
          <input id="state" placeholder="e.g. Karnataka" className="rounded-md border px-3 py-2" />
        </div>
        <div className="grid gap-1">
          <label htmlFor="income" className="text-sm font-medium">Annual Income</label>
          <input id="income" placeholder="e.g. 450000" className="rounded-md border px-3 py-2" />
        </div>
        <button type="button" className="rounded-lg bg-civicBlue px-4 py-2 font-semibold text-white">Save Draft</button>
      </form>
    </section>
  );
}
