'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { fetchProfile } from '../services/profileApi';
import {
  INITIAL_ANSWERS,
  AnswerState,
  answersReady,
  buildSearchParams,
  cacheAnswers,
  clearCachedAnswers,
  hasSessionToken,
  loadCachedAnswers,
  profileToAnswers
} from '../utils/userFilters';
import { useDynamicResultsPath } from '../hooks/useDynamicResultsPath';

const GENDER_OPTIONS = ['Male', 'Female', 'Other'];
const CATEGORY_OPTIONS = ['General', 'OBC', 'SC', 'ST', 'EWS'];
const OCCUPATION_OPTIONS = ['Salaried', 'Self-employed', 'Farmer', 'Homemaker', 'Unemployed', 'Retired'];
const EDUCATION_OPTIONS = ['Below 10th', 'High School', 'Intermediate', 'Graduate', 'Post Graduate', 'Doctorate'];
const STATE_OPTIONS = ['All India', 'Andhra Pradesh', 'Bihar', 'Delhi', 'Gujarat', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Rajasthan', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'West Bengal'];

const AGE_RANGES = ['1-10', '11-20', '21-40', '41-60', '60+'];
const INCOME_RANGES = ['Below ₹1L', '₹1L-₹2.5L', '₹2.5L-₹5L', '₹5L-₹10L', 'Above ₹10L'];

const STEPS = [
  { id: 1, label: 'Personal', icon: '👤' },
  { id: 2, label: 'Economic', icon: '💰' },
  { id: 3, label: 'Social', icon: '🎓' },
];

function Chip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`chip ${active ? 'chip-on' : 'chip-off'}`}
    >
      {label}
    </button>
  );
}

export default function HomePage() {
  const router = useRouter();
  const formRef = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(1);
  const [answers, setAnswers] = useState<AnswerState>({ ...INITIAL_ANSWERS });
  const [prefillSource, setPrefillSource] = useState<'profile' | 'cache' | null>(null);
  const { path: dynamicResultsPath } = useDynamicResultsPath();

  const set = <K extends keyof AnswerState>(field: K, value: AnswerState[K]) =>
    setAnswers(prev => ({ ...prev, [field]: value }));

  const scrollToForm = () => formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  useEffect(() => {
    const cached = loadCachedAnswers();
    if (cached) { setAnswers(prev => ({ ...prev, ...cached })); setPrefillSource('cache'); setStep(3); }
  }, []);

  useEffect(() => {
    if (!hasSessionToken()) return;
    let cancelled = false;
    async function hydrateProfile() {
      try {
        const profile = await fetchProfile();
        if (!profile || cancelled) return;
        setAnswers(prev => ({ ...prev, ...profileToAnswers(profile) }));
        setPrefillSource('profile');
        setStep(3);
      } catch { /* ignore */ }
    }
    hydrateProfile();
    return () => { cancelled = true; };
  }, []);

  const handleSubmit = (override?: AnswerState) => {
    const payload = override || answers;
    const params = buildSearchParams(payload);
    if (!hasSessionToken()) cacheAnswers(payload);
    else clearCachedAnswers();
    const query = params.toString();
    router.push(query ? `/results?${query}` : dynamicResultsPath || '/results');
  };

  return (
    <div className="flex flex-col">
      {/* ═══ HERO ═══ */}
      <section className="pt-16 pb-20 lg:pt-24 lg:pb-28">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-surfaceContainer border border-outlineGhost mb-8">
            <span className="stat-dot" />
            <span className="text-xs font-body font-semibold text-onSurfaceVariant tracking-wide uppercase">Smart Government Scheme Discovery</span>
          </div>

          <h1 className="display-xl mb-6">
            Find the Schemes You're Eligible For,{' '}
            <span className="text-accent">Instantly.</span>
          </h1>

          <p className="body-lg text-onSurfaceVariant max-w-xl mb-10">
            A smart, privacy-first companion to help you navigate and apply for government benefits without the bureaucratic headache.
          </p>

          <div className="flex flex-wrap items-center gap-4 mb-12">
            <button onClick={scrollToForm} className="btn-primary">
              Start Matching
            </button>
            {prefillSource === 'profile' && answersReady(answers) ? (
              <button onClick={() => handleSubmit(answers)} className="btn-outline">
                Explore Schemes →
              </button>
            ) : (
              <button onClick={scrollToForm} className="btn-outline">
                Explore Schemes →
              </button>
            )}
          </div>

          {prefillSource && (
            <p className="body-sm text-onSurfaceVariant mb-6">
              {prefillSource === 'profile'
                ? '✓ Pre-filled from your saved profile.'
                : '✓ Using filters from your last session.'}
            </p>
          )}

          {/* Stats row — like the agriculture reference */}
          <div className="flex items-center gap-8 text-sm">
            <div className="flex items-center gap-2">
              <span className="stat-dot" />
              <span className="text-onSurfaceVariant">100+ Schemes</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="stat-dot" />
              <span className="text-onSurfaceVariant">Pan India</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="stat-dot" />
              <span className="text-onSurfaceVariant">Instant Results</span>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ FEATURES - "Built for Modern Sovereignty" ═══ */}
      <section className="pb-24">
        <h2 className="headline-lg text-center mb-12">Built for Modern Sovereignty</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[
            {
              icon: '🔒',
              title: 'Privacy-first Architecture',
              desc: 'Your personal data never leaves your device. Our local processing engine ensures your sensitive information remains exclusively under your control.',
              link: 'Zero Knowledge Verification →',
            },
            {
              icon: '⚡',
              title: 'Smart Eligibility',
              desc: 'Detailed scorecards tell you why you qualify for each scheme, using smart criteria matching.',
              link: null,
            },
            {
              icon: '📴',
              title: 'Works Offline',
              desc: 'Access information even without an internet connection. Perfect for remote accessibility.',
              link: null,
            },
            {
              icon: '📋',
              title: 'Document Guidance',
              desc: "Know exactly what documents you need before you apply. We provide custom checklists for every scheme you're matched with.",
              link: null,
            },
          ].map((f, i) => (
            <div key={i} className="card card-hover p-7 flex flex-col gap-3">
              <div className="w-11 h-11 rounded-xl bg-surfaceVariant flex items-center justify-center text-xl">
                {f.icon}
              </div>
              <h3 className="headline-sm">{f.title}</h3>
              <p className="body-sm text-onSurfaceVariant leading-relaxed">{f.desc}</p>
              {f.link && (
                <span className="text-primary text-sm font-semibold mt-1">{f.link}</span>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* ═══ HOW IT WORKS ═══ */}
      <section className="pb-24">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-12">
          <div>
            <span className="label-text text-primary block mb-2">THE PROCESS</span>
            <h2 className="headline-lg">How it works</h2>
          </div>
          <p className="body-sm text-onSurfaceVariant max-w-sm">
            A streamlined journey from profile creation to personalised government assistance, built with speed in mind.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
          {[
            { icon: '👤', title: 'Input Profile', desc: 'Tell us a little about your situation. All data stays on-device.' },
            { icon: '🧠', title: 'Smart Match', desc: 'Our engine runs millions of combinations to find your best matches.' },
            { icon: '📊', title: 'View Results', desc: 'Browse your eligible schemes with high-accuracy score cards.' },
            { icon: '🗺️', title: 'Get Guided', desc: 'Follow step-by-step instructions to complete your application correctly.' },
          ].map((s, i) => (
            <div key={i} className="text-center">
              <div className="w-14 h-14 rounded-2xl bg-surfaceContainer border border-outlineGhost flex items-center justify-center text-2xl mx-auto mb-4">
                {s.icon}
              </div>
              <h4 className="font-display font-bold text-sm mb-2">{s.title}</h4>
              <p className="body-sm text-onSurfaceVariant">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ═══ QUESTIONNAIRE ═══ */}
      <div ref={formRef} className="scroll-mt-8">
        <section className="card p-8 lg:p-12 mb-20">
          <span className="label-text text-primary block mb-2">ELIGIBILITY CHECK</span>
          <h2 className="headline-lg mb-2">Tell us about yourself</h2>
          <p className="body-sm text-onSurfaceVariant mb-8 max-w-lg">
            Complete these three quick steps so we can match you with the most relevant schemes.
          </p>

          {/* Progress */}
          <div className="progress-bar mb-8">
            <div className="progress-fill" style={{ width: `${((step - 1) / 2) * 100}%` }} />
          </div>

          {/* Steps */}
          <div className="flex items-center gap-2 mb-10">
            {STEPS.map(s => (
              <button
                key={s.id}
                onClick={() => setStep(s.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-body font-medium transition-all ${
                  step === s.id
                    ? 'bg-primary text-onPrimary'
                    : step > s.id
                      ? 'bg-primaryContainer/30 text-primary'
                      : 'bg-surfaceContainerHigh text-onSurfaceVariant hover:bg-surfaceBright'
                }`}
              >
                {step > s.id ? '✓' : s.icon} {s.label}
              </button>
            ))}
          </div>

          {/* Content */}
          <div className="min-h-[240px]">
            {step === 1 && (
              <div className="grid gap-7 animate-slide-up">
                <div>
                  <label className="label-text mb-3 block">Age Range</label>
                  <div className="flex flex-wrap gap-2">{AGE_RANGES.map(r => <Chip key={r} label={r} active={answers.age === r} onClick={() => set('age', r)} />)}</div>
                </div>
                <div>
                  <label className="label-text mb-3 block">Gender</label>
                  <div className="flex flex-wrap gap-2">{GENDER_OPTIONS.map(g => <Chip key={g} label={g} active={answers.gender === g} onClick={() => set('gender', g)} />)}</div>
                </div>
                <div>
                  <label className="label-text mb-3 block">State</label>
                  <div className="flex flex-wrap gap-2">{STATE_OPTIONS.map(s => <Chip key={s} label={s} active={answers.state === s} onClick={() => set('state', s)} />)}</div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="grid gap-7 animate-slide-up">
                <div>
                  <label className="label-text mb-3 block">Annual Income</label>
                  <div className="flex flex-wrap gap-2">{INCOME_RANGES.map(r => <Chip key={r} label={r} active={answers.income === r} onClick={() => set('income', r)} />)}</div>
                </div>
                <div>
                  <label className="label-text mb-3 block">Occupation</label>
                  <div className="flex flex-wrap gap-2">{OCCUPATION_OPTIONS.map(o => <Chip key={o} label={o} active={answers.occupation === o} onClick={() => set('occupation', o)} />)}</div>
                </div>
                <div>
                  <label className="label-text mb-3 block">Below Poverty Line (BPL)?</label>
                  <div className="flex gap-2">
                    <Chip label="Yes" active={answers.isBpl === true} onClick={() => set('isBpl', true)} />
                    <Chip label="No" active={answers.isBpl === false} onClick={() => set('isBpl', false)} />
                  </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="grid gap-7 animate-slide-up">
                <div>
                  <label className="label-text mb-3 block">Category</label>
                  <div className="flex flex-wrap gap-2">{CATEGORY_OPTIONS.map(c => <Chip key={c} label={c} active={answers.category === c} onClick={() => set('category', c)} />)}</div>
                </div>
                <div>
                  <label className="label-text mb-3 block">Education Level</label>
                  <div className="flex flex-wrap gap-2">{EDUCATION_OPTIONS.map(e => <Chip key={e} label={e} active={answers.education === e} onClick={() => set('education', e)} />)}</div>
                </div>
                <div>
                  <label className="label-text mb-3 block">Are you a student?</label>
                  <div className="flex gap-2">
                    <Chip label="Yes" active={answers.isStudent === true} onClick={() => set('isStudent', true)} />
                    <Chip label="No" active={answers.isStudent === false} onClick={() => set('isStudent', false)} />
                  </div>
                </div>
                <div>
                  <label className="label-text mb-3 block">Do you have a disability?</label>
                  <div className="flex gap-2">
                    <Chip label="Yes" active={answers.disability === true} onClick={() => set('disability', true)} />
                    <Chip label="No" active={answers.disability === false} onClick={() => set('disability', false)} />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Nav */}
          <div className="flex justify-between items-center mt-8 pt-6 border-t border-outlineGhost">
            <button
              onClick={() => setStep(Math.max(1, step - 1))}
              disabled={step === 1}
              className="btn-outline !py-2.5 disabled:opacity-30 disabled:cursor-not-allowed text-sm"
            >
              ← Back
            </button>
            {step < 3 ? (
              <button onClick={() => setStep(step + 1)} className="btn-primary !py-2.5 text-sm">
                Next Step →
              </button>
            ) : (
              <button onClick={() => handleSubmit()} className="btn-primary !py-2.5 text-sm">
                Find My Schemes ✨
              </button>
            )}
          </div>
        </section>
      </div>

      {/* ═══ CTA BANNER ═══ */}
      <section className="card p-12 lg:p-16 text-center mb-12" style={{ background: 'linear-gradient(135deg, var(--color-surface-container), var(--color-surface-container-high))' }}>
        <h2 className="display-lg mb-4">
          Ready to secure your benefits?
        </h2>
        <p className="body-md text-onSurfaceVariant max-w-lg mx-auto mb-8">
          Join thousands of citizens using Sovereign Intelligence to navigate complex systems with ease and dignity.
        </p>
        <button onClick={scrollToForm} className="btn-primary mx-auto">
          Start Your Free Match
        </button>
      </section>
    </div>
  );
}
