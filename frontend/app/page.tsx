import Link from 'next/link';
import SectionCard from '../components/SectionCard';

const sections = [
  {
    title: 'Profile Builder',
    href: '/profile',
    description: 'Capture a resident profile to start eligibility analysis.'
  },
  {
    title: 'Scheme Explorer',
    href: '/results',
    description: 'Preview placeholder results and ranking states.'
  },
  {
    title: 'Scheme Detail',
    href: '/scheme',
    description: 'Inspect a single scheme mock detail view.'
  },
  {
    title: 'Draft Preview',
    href: '/draft',
    description: 'Review mock editorial drafts before publishing.'
  }
];

export default function Home() {
  return (
    <div className="space-y-8 py-10">
      <section className="space-y-2">
        <p className="text-sm uppercase tracking-wide text-civicBlue">CivicAssist</p>
        <h1 className="text-4xl font-bold">Civic intelligence toolkit</h1>
        <p className="text-lg text-slate-600">
          Opinionated scaffolding for the CivicTech squad to explore scheme data, gather user inputs, and publish insights.
        </p>
      </section>
      <div className="grid gap-4 sm:grid-cols-2">
        {sections.map((section) => (
          <Link key={section.href} href={section.href}>
            <SectionCard {...section} />
          </Link>
        ))}
      </div>
    </div>
  );
}
