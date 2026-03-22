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
      className={`rounded-full px-5 py-2.5 font-body text-sm font-medium transition-all duration-300 border ${
        active
          ? 'bg-primary text-onPrimary border-white/10 shadow-[0_0_18px_rgba(68,216,241,0.3)]'
          : 'bg-surfaceContainerHigh text-onSurface border-transparent hover:bg-surfaceContainerHighest'
      }`}
    >
      {label}
    </button>
  );
}

const FEATURES = [
  { icon: '🔍', title: 'Smart Matching', desc: 'AI-powered eligibility analysis across 100+ government schemes.' },
  { icon: '⚡', title: 'Instant Results', desc: 'Get personalised scheme recommendations in seconds.' },
  { icon: '📋', title: 'Step-by-Step', desc: 'Clear application guides with required document checklists.' },
];

export default function HomePage() {
  const router = useRouter();
  const formRef = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(1);
  const [answers, setAnswers] = useState<AnswerState>({ ...INITIAL_ANSWERS });
  const [prefillSource, setPrefillSource] = useState<'profile' | 'cache' | null>(null);
  const { path: dynamicResultsPath } = useDynamicResultsPath();

  const set = <K extends keyof AnswerState>(field: K, value: AnswerState[K]) =>
    setAnswers(prev => ({ ...prev, [field]: value }));

  const scrollToForm = () => {
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  useEffect(() => {
    const cached = loadCachedAnswers();
    if (cached) {
      setAnswers(prev => ({ ...prev, ...cached }));
      setPrefillSource('cache');
      setStep(3);
    }
  }, []);

  useEffect(() => {
    if (!hasSessionToken()) return;
    let cancelled = false;
    async function hydrateProfile() {
      try {
        const profile = await fetchProfile();
        if (!profile || cancelled) return;
        const mapped = profileToAnswers(profile);
        setAnswers(prev => ({ ...prev, ...mapped }));
        setPrefillSource('profile');
        setStep(3);
      } catch (error) {
        // ignore missing profile
      }
    }
    hydrateProfile();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSubmit = (override?: AnswerState) => {
    const payload = override || answers;
    const params = buildSearchParams(payload);
    if (!hasSessionToken()) {
      cacheAnswers(payload);
    } else {
      clearCachedAnswers();
    }
    const query = params.toString();
    const target = query ? `/results?${query}` : dynamicResultsPath || '/results';
    router.push(target);
  };

  return (
    <div className="flex flex-col gap-0">
      {/* ═══ HERO ═══ */}
      <section className="flex flex-col items-center text-center pt-16 pb-20">
        <span className="label-text text-primary mb-4 tracking-widest">INTELLIGENT SCHEME DISCOVERY</span>
        <h1 className="display-lg max-w-3xl leading-[1.05] text-glow drop-shadow-[0_0_50px_rgba(68,216,241,0.2)]">
          Find Government Schemes <span className="text-primary">Made for You</span>
        </h1>
        <p className="body-md text-onSurfaceVariant mt-6 max-w-xl">
          Answer a few simple questions about yourself and instantly discover every government scheme you're eligible for — with clear guidance on how to apply.
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <button
            onClick={scrollToForm}
            className="bg-gradient-to-br from-primary to-primaryContainer text-onPrimary rounded-full px-10 py-4 font-body font-bold text-base transition-all shadow-[0_4px_30px_rgba(68,216,241,0.2)] hover:-translate-y-1 hover:shadow-[0_8px_40px_rgba(68,216,241,0.35)] hover:brightness-110 border-none cursor-pointer"
          >
            Get Started →
          </button>
          {prefillSource === 'profile' && answersReady(answers) && (
            <button
              onClick={() => handleSubmit(answers)}
              className="rounded-full border border-primary/30 px-8 py-4 font-body font-bold text-base text-primary hover:bg-primary/10 transition-all"
            >
              Find Schemes From My Profile
            </button>
          )}
        </div>
        {prefillSource && (
          <p className="mt-3 text-xs text-onSurfaceVariant">
            {prefillSource === 'profile'
              ? 'We pre-filled your answers using the saved profile information.'
              : 'Using the last filters you tried on this device.'}
          </p>
        )}
      </section>

      {/* ═══ FEATURES ═══ */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-24">
        {FEATURES.map((f, i) => (
          <div
            key={i}
            className="bg-surfaceContainer/80 backdrop-blur-[16px] rounded-[1.5rem] p-8 border border-outlineGhost transition-all duration-400 hover:-translate-y-1 hover:border-[#454652]/40"
          >
            <span className="text-3xl mb-4 block">{f.icon}</span>
            <h3 className="headline-sm mb-2">{f.title}</h3>
            <p className="body-sm text-onSurfaceVariant">{f.desc}</p>
          </div>
        ))}
      </section>

      {/* ═══ QUESTIONNAIRE ═══ */}
      <div ref={formRef} className="scroll-mt-8">
        <section className="bg-surfaceContainerLow rounded-[2rem] p-10 lg:p-14 border border-outlineGhost shadow-[0_20px_80px_rgba(0,0,0,0.3)] mb-24">
          <span className="label-text text-primary block mb-2">ELIGIBILITY CHECK</span>
          <h2 className="headline-lg mb-10">Tell us about yourself</h2>

          {/* Step Indicators */}
          <div className="flex items-center gap-3 mb-10">
            {STEPS.map(s => (
              <button
                key={s.id}
                onClick={() => setStep(s.id)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-full font-body text-sm font-medium transition-all duration-300 border ${
                  step === s.id
                    ? 'bg-primary text-onPrimary border-white/10 shadow-[0_0_18px_rgba(68,216,241,0.25)]'
                    : 'bg-surfaceContainerHigh text-onSurfaceVariant border-transparent hover:bg-surfaceContainerHighest'
                }`}
              >
                <span>{s.icon}</span>{s.label}
              </button>
            ))}
          </div>

          {/* Step Content */}
          <div className="min-h-[260px]">
            {step === 1 && (
              <div className="grid gap-8 animate-[slideUp_0.3s_ease-out]">
                <div>
                  <label className="label-text mb-3 block">Age Range</label>
                  <div className="flex flex-wrap gap-2">
                    {AGE_RANGES.map(r => <Chip key={r} label={r} active={answers.age === r} onClick={() => set('age', r)} />)}
                  </div>
                </div>
                <div>
                  <label className="label-text mb-3 block">Gender</label>
                  <div className="flex flex-wrap gap-2">
                    {GENDER_OPTIONS.map(g => <Chip key={g} label={g} active={answers.gender === g} onClick={() => set('gender', g)} />)}
                  </div>
                </div>
                <div>
                  <label className="label-text mb-3 block">State</label>
                  <div className="flex flex-wrap gap-2">
                    {STATE_OPTIONS.map(s => <Chip key={s} label={s} active={answers.state === s} onClick={() => set('state', s)} />)}
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="grid gap-8 animate-[slideUp_0.3s_ease-out]">
                <div>
                  <label className="label-text mb-3 block">Annual Income</label>
                  <div className="flex flex-wrap gap-2">
                    {INCOME_RANGES.map(r => <Chip key={r} label={r} active={answers.income === r} onClick={() => set('income', r)} />)}
                  </div>
                </div>
                <div>
                  <label className="label-text mb-3 block">Occupation</label>
                  <div className="flex flex-wrap gap-2">
                    {OCCUPATION_OPTIONS.map(o => <Chip key={o} label={o} active={answers.occupation === o} onClick={() => set('occupation', o)} />)}
                  </div>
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
              <div className="grid gap-8 animate-[slideUp_0.3s_ease-out]">
                <div>
                  <label className="label-text mb-3 block">Category</label>
                  <div className="flex flex-wrap gap-2">
                    {CATEGORY_OPTIONS.map(c => <Chip key={c} label={c} active={answers.category === c} onClick={() => set('category', c)} />)}
                  </div>
                </div>
                <div>
                  <label className="label-text mb-3 block">Education Level</label>
                  <div className="flex flex-wrap gap-2">
                    {EDUCATION_OPTIONS.map(e => <Chip key={e} label={e} active={answers.education === e} onClick={() => set('education', e)} />)}
                  </div>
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
          <div className="flex justify-between items-center mt-10 pt-8 border-t border-outlineGhost">
            <button
              onClick={() => setStep(Math.max(1, step - 1))}
              disabled={step === 1}
              className="px-6 py-3 rounded-full font-body text-sm font-medium text-onSurfaceVariant bg-surfaceContainerHigh hover:bg-surfaceContainerHighest transition-all disabled:opacity-30 disabled:cursor-not-allowed"
            >
              ← Back
            </button>
            {step < 3 ? (
              <button
                onClick={() => setStep(step + 1)}
                className="px-8 py-3 rounded-full font-body text-sm font-bold bg-gradient-to-br from-primary to-primaryContainer text-onPrimary shadow-[0_4px_20px_rgba(68,216,241,0.15)] hover:-translate-y-0.5 hover:shadow-[0_6px_28px_rgba(68,216,241,0.25)] transition-all"
              >
                Next Step →
              </button>
            ) : (
              <button
                onClick={() => handleSubmit()}
                className="px-10 py-3 rounded-full font-body text-sm font-bold bg-gradient-to-br from-primary to-primaryContainer text-onPrimary shadow-[0_4px_20px_rgba(68,216,241,0.15)] hover:-translate-y-0.5 hover:shadow-[0_6px_28px_rgba(68,216,241,0.25)] transition-all"
              >
                Find My Schemes ✨
              </button>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
