'use client';

import { Suspense } from 'react';
import ProfileForm from '../../components/ProfileForm';

export default function ProfilePage() {
  return (
    <section className="max-w-3xl mx-auto py-10">
      <div className="mb-8 animate-fade-in-up">
        <span className="label-text text-primary block mb-2">YOUR PROFILE</span>
        <h1 className="headline-lg">Account Settings</h1>
        <p className="body-sm text-onSurfaceVariant mt-3 max-w-lg leading-relaxed">
          Keep your profile up to date so CivicAssist can find the best schemes for you automatically.
        </p>
      </div>
      <Suspense
        fallback={
          <div className="glass-card p-10 flex items-center justify-center hover:transform-none">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        }
      >
        <ProfileForm />
      </Suspense>
    </section>
  );
}
