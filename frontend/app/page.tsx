'use client';

import { useState, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import VerificationHandler from '../components/VerificationHandler';
import StepIndicator from '../components/StepIndicator';
import { UserAnswers } from '../types';

const STEPS = ['Personal', 'Economic', 'Education & Social'];

const GENDER_OPTIONS = ['Male', 'Female', 'Other'];
const CATEGORY_OPTIONS = ['General', 'OBC', 'SC', 'ST', 'EWS'];
const OCCUPATION_OPTIONS = ['Student', 'Salaried', 'Self-employed', 'Farmer', 'Homemaker', 'Unemployed', 'Retired'];
const EDUCATION_OPTIONS = ['Below 10th', 'High School', 'Intermediate', 'Graduate', 'Post Graduate', 'Doctorate'];
const STATE_OPTIONS = ['All India', 'Andhra Pradesh', 'Bihar', 'Delhi', 'Gujarat', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Rajasthan', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'West Bengal'];

const AGE_RANGES = ['1-10', '11-20', '21-40', '41-60', '60+'];
const INCOME_RANGES = ['Below ₹1L', '₹1L-₹2.5L', '₹2.5L-₹5L', '₹5L-₹8L', '₹8L-₹12L', 'Above ₹12L'];

function Chip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`border border-transparent rounded-full px-5 py-2.5 font-body text-sm font-medium transition-all duration-300 ${
        active
          ? 'bg-primary text-onPrimary shadow-[0_0_15px_rgba(68,216,241,0.25)] border-white/10'
          : 'bg-surfaceContainerHigh text-onSurface hover:bg-surfaceContainerHighest'
      }`}
    >
      {label}
    </button>
  );
}

function ageRangeToNumber(range: string): number {
  if (range === '1-10') return 5;
  if (range === '11-20') return 15;
  if (range === '21-40') return 30;
  if (range === '41-60') return 50;
  return 65;
}

function incomeRangeToNumber(range: string): number {
  if (range === 'Below ₹1L') return 50000;
  if (range === '₹1L-₹2.5L') return 175000;
  if (range === '₹2.5L-₹5L') return 375000;
  if (range === '₹5L-₹8L') return 650000;
  if (range === '₹8L-₹12L') return 1000000;
  return 1500000;
}

export default function Home() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [ageRange, setAgeRange] = useState('');
  const [incomeRange, setIncomeRange] = useState('');
  const [answers, setAnswers] = useState<Partial<UserAnswers>>({
    age: 25,
    gender: '',
    state: 'All India',
    category: '',
    disability: false,
    occupation: '',
    income: 300000,
    isStudent: false,
    isBpl: false,
    education: '',
  });

  const update = (key: keyof UserAnswers, value: UserAnswers[keyof UserAnswers]) => {
    setAnswers(prev => ({ ...prev, [key]: value }));
  };

  const canProceed = () => {
    if (step === 0) return answers.gender && ageRange;
    if (step === 1) return answers.occupation && incomeRange;
    return answers.education;
  };

  const handleNext = () => {
    if (step < 2) {
      setStep(step + 1);
    } else {
      const params = new URLSearchParams();
      Object.entries(answers).forEach(([k, v]) => {
        if (v !== undefined && v !== '') params.set(k, String(v));
      });
      router.push(`/results?${params.toString()}`);
    }
  };

  return (
    <div className="flex flex-col gap-16">
      <Suspense fallback={null}>
        <VerificationHandler />
      </Suspense>

      {/* Hero */}
      <section className="flex flex-col items-start gap-6 pt-4">
        <h1 className="display-lg text-primary text-glow drop-shadow-[0_0_40px_rgba(68,216,241,0.3)]">
          Find Your Benefits
        </h1>
        <p className="body-md text-onSurfaceVariant max-w-2xl">
          Answer a few questions and we&apos;ll match you with government schemes you&apos;re eligible for. It takes less than 2 minutes.
        </p>
      </section>

      {/* Questionnaire */}
      <section className="max-w-2xl w-full">
        <StepIndicator steps={STEPS} currentStep={step} />

        <div className="bg-surfaceContainer/80 backdrop-blur-[16px] rounded-[1.5rem] p-10 border border-outlineGhost shadow-[0_10px_40px_rgba(0,0,0,0.2)]">
          {/* Step 0: Personal */}
          {step === 0 && (
            <div className="space-y-8">
              <div>
                <label className="label-text block mb-3">Age Group</label>
                <div className="flex flex-wrap gap-3">
                  {AGE_RANGES.map(r => (
                    <Chip
                      key={r}
                      label={r}
                      active={ageRange === r}
                      onClick={() => {
                        setAgeRange(r);
                        update('age', ageRangeToNumber(r));
                      }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="label-text block mb-3">Gender</label>
                <div className="flex flex-wrap gap-3">
                  {GENDER_OPTIONS.map(g => (
                    <Chip key={g} label={g} active={answers.gender === g} onClick={() => update('gender', g)} />
                  ))}
                </div>
              </div>

              <div>
                <label className="label-text block mb-3">State</label>
                <select
                  value={answers.state}
                  onChange={e => update('state', e.target.value)}
                  className="w-full bg-surfaceContainerHigh text-onSurface font-body rounded-xl px-4 py-3 border border-outlineGhost outline-none focus:border-primary transition-colors"
                >
                  {STATE_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>
          )}

          {/* Step 1: Economic */}
          {step === 1 && (
            <div className="space-y-8">
              <div>
                <label className="label-text block mb-3">Annual Income</label>
                <div className="flex flex-wrap gap-3">
                  {INCOME_RANGES.map(r => (
                    <Chip
                      key={r}
                      label={r}
                      active={incomeRange === r}
                      onClick={() => {
                        setIncomeRange(r);
                        update('income', incomeRangeToNumber(r));
                      }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="label-text block mb-3">Occupation</label>
                <div className="flex flex-wrap gap-3">
                  {OCCUPATION_OPTIONS.map(o => (
                    <Chip key={o} label={o} active={answers.occupation === o} onClick={() => update('occupation', o)} />
                  ))}
                </div>
              </div>

              <div>
                <label className="label-text block mb-3">BPL Card Holder?</label>
                <div className="flex gap-3">
                  <Chip label="Yes" active={answers.isBpl === true} onClick={() => update('isBpl', true)} />
                  <Chip label="No" active={answers.isBpl === false} onClick={() => update('isBpl', false)} />
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Education & Social */}
          {step === 2 && (
            <div className="space-y-8">
              <div>
                <label className="label-text block mb-3">Education Level</label>
                <div className="flex flex-wrap gap-3">
                  {EDUCATION_OPTIONS.map(e => (
                    <Chip key={e} label={e} active={answers.education === e} onClick={() => update('education', e)} />
                  ))}
                </div>
              </div>

              <div>
                <label className="label-text block mb-3">Category</label>
                <div className="flex flex-wrap gap-3">
                  {CATEGORY_OPTIONS.map(c => (
                    <Chip key={c} label={c} active={answers.category === c} onClick={() => update('category', c)} />
                  ))}
                </div>
              </div>

              <div className="flex gap-6">
                <div>
                  <label className="label-text block mb-3">Disability?</label>
                  <div className="flex gap-3">
                    <Chip label="Yes" active={answers.disability === true} onClick={() => update('disability', true)} />
                    <Chip label="No" active={answers.disability === false} onClick={() => update('disability', false)} />
                  </div>
                </div>
                <div>
                  <label className="label-text block mb-3">Currently a Student?</label>
                  <div className="flex gap-3">
                    <Chip label="Yes" active={answers.isStudent === true} onClick={() => update('isStudent', true)} />
                    <Chip label="No" active={answers.isStudent === false} onClick={() => update('isStudent', false)} />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex justify-between mt-10 pt-6 border-t border-outlineGhost">
            <button
              onClick={() => setStep(Math.max(0, step - 1))}
              disabled={step === 0}
              className="bg-transparent text-onSurfaceVariant border border-outlineGhost rounded-full px-7 py-3 font-body font-semibold text-sm transition-all hover:bg-[rgba(68,216,241,0.05)] disabled:opacity-30 disabled:cursor-not-allowed"
            >
              Back
            </button>
            <button
              onClick={handleNext}
              disabled={!canProceed()}
              className="bg-gradient-to-br from-primary to-primaryContainer text-onPrimary border-none rounded-full px-10 py-3 font-body font-semibold text-sm cursor-pointer transition-all shadow-[0_4px_20px_rgba(68,216,241,0.15)] hover:-translate-y-0.5 hover:shadow-[0_6px_24px_rgba(68,216,241,0.25)] hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:translate-y-0"
            >
              {step < 2 ? 'Continue' : 'Find Schemes →'}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
