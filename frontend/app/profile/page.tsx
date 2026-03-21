import { Suspense } from 'react';
import ProfileForm from '../../components/ProfileForm';

export default function ProfilePage() {
  return (
    <section className="space-y-6 py-10">
      <div>
        <p className="text-sm uppercase tracking-wide text-civicBlue">Resident profile</p>
        <h1 className="text-3xl font-bold">Profile intake form</h1>
        <p className="text-slate-600">Capture or edit the signed-in user's profile details.</p>
      </div>
      <Suspense fallback={<div className="rounded-xl border border-dashed border-slate-300 bg-white p-6">Loading profile…</div>}>
        <ProfileForm />
      </Suspense>
    </section>
  );
}
