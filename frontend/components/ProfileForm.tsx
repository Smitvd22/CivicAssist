'use client';

import { useEffect, useState } from 'react';
import { fetchProfile, saveProfile } from '../services/profileApi';

const GENDER_OPTIONS = ['Male', 'Female', 'Other'];
const CATEGORY_OPTIONS = ['General', 'OBC', 'SC', 'ST', 'EWS'];
const OCCUPATION_OPTIONS = ['Student', 'Salaried', 'Self-employed', 'Farmer', 'Homemaker', 'Unemployed', 'Retired'];
const EDUCATION_OPTIONS = ['Below 10th', 'High School', 'Intermediate', 'Graduate', 'Post Graduate', 'Doctorate'];
const STATE_OPTIONS = ['All India', 'Andhra Pradesh', 'Bihar', 'Delhi', 'Gujarat', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Rajasthan', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'West Bengal'];

const defaultProfile = {
  name: '',
  age: '',
  gender: '',
  income: '',
  state: '',
  category: '',
  occupation: '',
  disability: false,
  education: '',
  family_size: '',
  whatsapp_number: ''
};

type ProfileState = typeof defaultProfile;
type Status = 'idle' | 'loading' | 'saving' | 'success' | 'error';

function SelectField({ label, id, value, options, onChange }: {
  label: string; id: string; value: string; options: string[];
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
}) {
  return (
    <div className="grid gap-2">
      <label htmlFor={id} className="label-text">{label}</label>
      <select
        id={id}
        value={value}
        onChange={onChange}
        className="bg-surfaceContainerHigh text-onSurface border border-outlineGhost rounded-xl px-4 py-3 font-body text-sm focus:outline-none focus:border-primary/50 transition-colors appearance-none"
      >
        <option value="">Select {label.toLowerCase()}</option>
        {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
      </select>
    </div>
  );
}

function InputField({ label, id, type = 'text', value, onChange }: {
  label: string; id: string; type?: string; value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <div className="grid gap-2">
      <label htmlFor={id} className="label-text">{label}</label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        className="bg-surfaceContainerHigh text-onSurface border border-outlineGhost rounded-xl px-4 py-3 font-body text-sm focus:outline-none focus:border-primary/50 transition-colors"
      />
    </div>
  );
}

export default function ProfileForm() {
  const [profile, setProfile] = useState<ProfileState>(defaultProfile);
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState('');

  useEffect(() => {
    async function loadProfile() {
      setStatus('loading');
      try {
        const existing = await fetchProfile();
        if (existing) {
          setProfile({
            name: existing.name || '',
            age: existing.age?.toString() || '',
            gender: existing.gender || '',
            income: existing.income?.toString() || '',
            state: existing.state || '',
            category: existing.category || '',
            occupation: existing.occupation || '',
            disability: !!existing.disability,
            education: existing.education || '',
            family_size: existing.family_size?.toString() || '',
            whatsapp_number: existing.whatsapp_number || ''
          });
        }
        setStatus('idle');
      } catch {
        setStatus('error');
        setMessage('Please sign in to view your profile.');
      }
    }
    loadProfile();
  }, []);

  const handleChange = (field: keyof ProfileState) => (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const value = field === 'disability' ? (event.target as HTMLInputElement).checked : event.target.value;
    setProfile(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus('saving');
    setMessage('');
    try {
      const payload = {
        name: profile.name || null,
        age: profile.age ? Number(profile.age) : null,
        gender: profile.gender || null,
        income: profile.income ? Number(profile.income) : null,
        state: profile.state || null,
        category: profile.category || null,
        occupation: profile.occupation || null,
        disability: profile.disability,
        education: profile.education || null,
        family_size: profile.family_size ? Number(profile.family_size) : null,
        whatsapp_number: profile.whatsapp_number || null
      };
      await saveProfile(payload);
      setStatus('success');
      setMessage('Profile saved successfully!');
    } catch {
      setStatus('error');
      setMessage('Unable to save profile. Please try again.');
    }
  };

  if (status === 'loading') {
    return (
      <div className="flex items-center justify-center py-10">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-surfaceContainer/80 backdrop-blur-[16px] rounded-[1.5rem] p-8 border border-outlineGhost shadow-[inset_0_0_40px_rgba(0,0,0,0.2)]">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <InputField label="Full Name" id="name" value={profile.name} onChange={handleChange('name')} />
        <InputField label="Age" id="age" type="number" value={profile.age} onChange={handleChange('age')} />
        <SelectField label="Gender" id="gender" value={profile.gender} options={GENDER_OPTIONS} onChange={handleChange('gender')} />
        <InputField label="Annual Income (₹)" id="income" type="number" value={profile.income} onChange={handleChange('income')} />
        <SelectField label="State" id="state" value={profile.state} options={STATE_OPTIONS} onChange={handleChange('state')} />
        <SelectField label="Category" id="category" value={profile.category} options={CATEGORY_OPTIONS} onChange={handleChange('category')} />
        <SelectField label="Occupation" id="occupation" value={profile.occupation} options={OCCUPATION_OPTIONS} onChange={handleChange('occupation')} />
        <SelectField label="Education" id="education" value={profile.education} options={EDUCATION_OPTIONS} onChange={handleChange('education')} />
        <InputField label="Family Size" id="family_size" type="number" value={profile.family_size} onChange={handleChange('family_size')} />
        <InputField label="WhatsApp Number" id="whatsapp_number" type="tel" value={profile.whatsapp_number} onChange={handleChange('whatsapp_number')} />
      </div>

      <div className="flex items-center gap-3 mt-6 px-1">
        <input
          id="disability"
          type="checkbox"
          checked={profile.disability}
          onChange={handleChange('disability')}
          className="w-5 h-5 rounded bg-surfaceContainerHigh border-outlineGhost accent-primary"
        />
        <label htmlFor="disability" className="label-text cursor-pointer">Person with disability</label>
      </div>

      <div className="flex items-center gap-4 mt-8 pt-6 border-t border-outlineGhost">
        <button
          type="submit"
          disabled={status === 'saving'}
          className="bg-gradient-to-br from-primary to-primaryContainer text-onPrimary rounded-full px-8 py-3 font-body font-semibold text-sm transition-all shadow-[0_4px_20px_rgba(68,216,241,0.15)] hover:-translate-y-0.5 hover:shadow-[0_6px_24px_rgba(68,216,241,0.25)] disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {status === 'saving' ? 'Saving…' : 'Save Profile'}
        </button>
        {message && (
          <span className={`font-body text-sm ${status === 'error' ? 'text-error' : 'text-primary'}`}>{message}</span>
        )}
      </div>
    </form>
  );
}
