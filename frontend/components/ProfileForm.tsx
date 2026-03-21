'use client';

import { useEffect, useState } from 'react';
import { fetchProfile, saveProfile } from '../services/profileApi';

const defaultProfile = {
  age: '',
  gender: '',
  income: '',
  state: '',
  category: '',
  occupation: '',
  disability: false,
  education: '',
  family_size: ''
};

type ProfileState = typeof defaultProfile;
type Status = 'idle' | 'loading' | 'saving' | 'success' | 'error';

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
            age: existing.age?.toString() || '',
            gender: existing.gender || '',
            income: existing.income?.toString() || '',
            state: existing.state || '',
            category: existing.category || '',
            occupation: existing.occupation || '',
            disability: !!existing.disability,
            education: existing.education || '',
            family_size: existing.family_size?.toString() || ''
          });
        }
        setStatus('idle');
      } catch (error) {
        setStatus('error');
        setMessage(error instanceof Error ? error.message : 'Unable to load profile');
      }
    }

    loadProfile();
  }, []);

  const handleChange = (field: keyof ProfileState) => (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const value = field === 'disability' ? (event.target as HTMLInputElement).checked : event.target.value;
    setProfile((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus('saving');
    setMessage('');

    try {
      const payload = {
        age: profile.age ? Number(profile.age) : null,
        gender: profile.gender || null,
        income: profile.income ? Number(profile.income) : null,
        state: profile.state || null,
        category: profile.category || null,
        occupation: profile.occupation || null,
        disability: profile.disability,
        education: profile.education || null,
        family_size: profile.family_size ? Number(profile.family_size) : null
      };

      await saveProfile(payload);
      setStatus('success');
      setMessage('Profile saved successfully.');
    } catch (error) {
      setStatus('error');
      setMessage(error instanceof Error ? error.message : 'Unable to save profile');
    }
  };

  return (
    <form className="grid gap-4 rounded-xl border border-dashed border-slate-300 bg-white p-6" onSubmit={handleSubmit}>
      <div className="grid gap-1">
        <label htmlFor="age" className="text-sm font-medium">Age</label>
        <input id="age" type="number" value={profile.age} onChange={handleChange('age')} className="rounded-md border px-3 py-2" />
      </div>
      <div className="grid gap-1">
        <label htmlFor="gender" className="text-sm font-medium">Gender</label>
        <input id="gender" value={profile.gender} onChange={handleChange('gender')} className="rounded-md border px-3 py-2" />
      </div>
      <div className="grid gap-1">
        <label htmlFor="income" className="text-sm font-medium">Annual Income</label>
        <input id="income" type="number" value={profile.income} onChange={handleChange('income')} className="rounded-md border px-3 py-2" />
      </div>
      <div className="grid gap-1">
        <label htmlFor="state" className="text-sm font-medium">State</label>
        <input id="state" value={profile.state} onChange={handleChange('state')} className="rounded-md border px-3 py-2" />
      </div>
      <div className="grid gap-1">
        <label htmlFor="category" className="text-sm font-medium">Category</label>
        <input id="category" value={profile.category} onChange={handleChange('category')} className="rounded-md border px-3 py-2" />
      </div>
      <div className="grid gap-1">
        <label htmlFor="occupation" className="text-sm font-medium">Occupation</label>
        <input id="occupation" value={profile.occupation} onChange={handleChange('occupation')} className="rounded-md border px-3 py-2" />
      </div>
      <div className="flex items-center gap-2">
        <input id="disability" type="checkbox" checked={profile.disability} onChange={handleChange('disability')} className="h-4 w-4" />
        <label htmlFor="disability" className="text-sm font-medium">Disability</label>
      </div>
      <div className="grid gap-1">
        <label htmlFor="education" className="text-sm font-medium">Education</label>
        <input id="education" value={profile.education} onChange={handleChange('education')} className="rounded-md border px-3 py-2" />
      </div>
      <div className="grid gap-1">
        <label htmlFor="family_size" className="text-sm font-medium">Family Size</label>
        <input id="family_size" type="number" value={profile.family_size} onChange={handleChange('family_size')} className="rounded-md border px-3 py-2" />
      </div>
      <button type="submit" disabled={status === 'saving'} className="rounded-lg bg-civicBlue px-4 py-2 font-semibold text-white">
        {status === 'saving' ? 'Saving…' : 'Save profile'}
      </button>
      {message && (
        <p className={`text-sm ${status === 'error' ? 'text-red-600' : 'text-green-600'}`}>{message}</p>
      )}
    </form>
  );
}
