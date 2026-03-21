import Link from 'next/link';
import SectionCard from '../components/SectionCard';
import LoginPanel from '../components/LoginPanel';
import VerificationHandler from '../components/VerificationHandler';
import SessionGate from '../components/SessionGate';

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
    <div className="grid gap-10 py-10 lg:grid-cols-[1.1fr_0.9fr]">
      <div className="lg:col-span-2">
        <VerificationHandler />
      </div>
      <section className="space-y-8">
        <div className="space-y-2">
          <p className="text-sm uppercase tracking-wide text-civicBlue">CivicAssist</p>
          <h1 className="text-4xl font-bold">Civic intelligence toolkit</h1>
          <p className="text-lg text-slate-600">
            Opinionated scaffolding for the CivicTech squad to explore scheme data, gather user inputs, and publish insights.
            Use your credentials to unlock workspace modules.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {sections.map((section) => (
            <Link key={section.href} href={section.href}>
              <SectionCard {...section} />
            </Link>
          ))}
        </div>
      </section>
      <SessionGate fallback={<LoginPanel />}>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-lg font-semibold text-civicBlue">You're signed in</p>
          <p className="mt-2 text-slate-600">Use the profile menu on the top bar or jump straight into the workspace.</p>
          <Link href="/workspace" className="mt-4 inline-flex rounded-lg bg-civicBlue px-4 py-2 font-semibold text-white">
            Go to workspace
          </Link>
        </div>
      </SessionGate>
    </div>
  );
}
