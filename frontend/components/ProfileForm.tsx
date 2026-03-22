'use client';

import { useEffect, useState } from 'react';
import { fetchProfile, saveProfile } from '../services/profileApi';

const GENDER_OPTIONS = ['Male', 'Female', 'Other'];
const CATEGORY_OPTIONS = ['General', 'OBC', 'SC', 'ST', 'EWS'];
const OCCUPATION_OPTIONS = ['Student', 'Salaried', 'Self-employed', 'Farmer', 'Homemaker', 'Unemployed', 'Retired'];
const EDUCATION_OPTIONS = ['Below 10th', 'High School', 'Intermediate', 'Graduate', 'Post Graduate', 'Doctorate'];
const STATE_OPTIONS = ['All India', 'Andhra Pradesh', 'Bihar', 'Delhi', 'Gujarat', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Rajasthan', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'West Bengal'];

const defaultProfile = { name: '', age: '', gender: '', income: '', state: '', category: '', occupation: '', disability: false, education: '', family_size: '', whatsapp_number: '' };
type ProfileState = typeof defaultProfile;
type Status = 'idle' | 'loading' | 'saving' | 'success' | 'error';

function SelectField({ label, id, value, options, onChange }: { label: string; id: string; value: string; options: string[]; onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void; }) {
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="label-text">{label}</label>
      <select id={id} value={value} onChange={onChange} className="input-field appearance-none cursor-pointer">{<option value="">Select</option>}{options.map(o => <option key={o} value={o}>{o}</option>)}</select>
    </div>
  );
}

function InputField({ label, id, type = 'text', value, onChange }: { label: string; id: string; type?: string; value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; }) {
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="label-text">{label}</label>
      <input id={id} type={type} value={value} onChange={onChange} className="input-field" />
    </div>
  );
}

export default function ProfileForm() {
  const [profile, setProfile] = useState<ProfileState>(defaultProfile);
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState('');

  useEffect(() => {
    async function load() {
      setStatus('loading');
      try {
        const existing = await fetchProfile();
        if (existing) setProfile({
          name: existing.name || '', age: existing.age?.toString() || '', gender: existing.gender || '',
          income: existing.income?.toString() || '', state: existing.state || '', category: existing.category || '',
          occupation: existing.occupation || '', disability: !!existing.disability, education: existing.education || '',
          family_size: existing.family_size?.toString() || '', whatsapp_number: existing.whatsapp_number || ''
        });
        setStatus('idle');
      } catch { setStatus('error'); setMessage('Please sign in to view your profile.'); }
    }
    load();
  }, []);

  const handleChange = (field: keyof ProfileState) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const v = field === 'disability' ? (e.target as HTMLInputElement).checked : e.target.value;
    setProfile(prev => ({ ...prev, [field]: v }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus('saving'); setMessage('');
    try {
      await saveProfile({
        name: profile.name || null, age: profile.age ? Number(profile.age) : null, gender: profile.gender || null,
        income: profile.income ? Number(profile.income) : null, state: profile.state || null, category: profile.category || null,
        occupation: profile.occupation || null, disability: profile.disability, education: profile.education || null,
        family_size: profile.family_size ? Number(profile.family_size) : null, whatsapp_number: profile.whatsapp_number || null
      });
      setStatus('success'); setMessage('Profile saved!');
    } catch { setStatus('error'); setMessage('Unable to save.'); }
  };

  if (status === 'loading') return <div className="flex justify-center py-10"><div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <form onSubmit={handleSubmit} className="card p-7">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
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
      <div className="flex items-center gap-2.5 mt-5">
        <input id="disability" type="checkbox" checked={profile.disability} onChange={handleChange('disability')} className="w-4 h-4 accent-primary cursor-pointer" />
        <label htmlFor="disability" className="label-text cursor-pointer">Person with disability</label>
      </div>
      <div className="flex items-center gap-3 mt-6 pt-5 border-t border-outlineGhost">
        <button type="submit" disabled={status === 'saving'} className="btn-primary disabled:opacity-50">
          {status === 'saving' ? 'Saving…' : status === 'success' ? '✓ Saved!' : 'Save Profile'}
        </button>
        {message && status === 'error' && <span className="text-xs text-error">{message}</span>}
      </div>
    </form>
  );
}
