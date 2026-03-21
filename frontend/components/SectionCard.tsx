type SectionCardProps = {
  title: string;
  description: string;
  href: string;
};

export default function SectionCard({ title, description, href }: SectionCardProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-civicBlue">
      <h2 className="text-2xl font-semibold">{title}</h2>
      <p className="mt-2 text-slate-600">{description}</p>
      <span className="mt-4 inline-flex items-center text-sm font-semibold text-civicBlue">
        Explore {href} →
      </span>
    </div>
  );
}
