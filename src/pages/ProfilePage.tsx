import { useState, type FormEvent } from 'react';
import { Calendar, CheckCircle2, Loader2, Mail, Save, Shield } from 'lucide-react';
import { api, formatShortDate } from '../lib/api.ts';
import type { UserProfile } from '../types.ts';
import { ErrorBanner } from '../components/StatusText.tsx';

const CAMPUSES = [
  'Bahadurabad Head Office',
  'Gulshan Campus',
  'North Karachi Campus',
  'Paposh Campus',
  'Korangi Campus',
  'Numaish Campus',
];

interface ProfilePageProps {
  user: UserProfile;
  onUserUpdated: (user: UserProfile) => void;
}

export function ProfilePage({ user, onUserUpdated }: ProfilePageProps) {
  const [name, setName] = useState(user.name);
  const [rollNumber, setRollNumber] = useState(user.rollNumber);
  const [campus, setCampus] = useState(user.campus);
  const [department, setDepartment] = useState(user.department);
  const [phone, setPhone] = useState(user.phone);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (name.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }

    setSaving(true);
    try {
      const res = await api.updateProfile({
        name: name.trim(),
        rollNumber: rollNumber.trim(),
        campus: campus.trim(),
        department: department.trim(),
        phone: phone.trim(),
      });
      onUserUpdated(res.user);
      setSuccess('Profile details updated successfully.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save profile changes.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="font-display text-xl font-bold text-[#0B2545]">Account Profile</h2>
        <p className="mt-1 text-sm text-slate-500">
          Keep your student campus and contact details accurate for prompt follow-ups.
        </p>

        {error && (
          <div className="mt-5">
            <ErrorBanner message={error} onDismiss={() => setError(null)} />
          </div>
        )}
        {success && (
          <div className="mt-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#009A44]" />
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSave} className="mt-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0B2545] focus:border-[#009A44] focus:outline-none focus:ring-2 focus:ring-[#009A44]/20"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Roll Number
              </label>
              <input
                type="text"
                value={rollNumber}
                onChange={(e) => setRollNumber(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono text-[#0B2545] focus:border-[#009A44] focus:outline-none focus:ring-2 focus:ring-[#009A44]/20"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Campus
              </label>
              <select
                value={campus}
                onChange={(e) => setCampus(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0B2545] focus:border-[#009A44] focus:outline-none focus:ring-2 focus:ring-[#009A44]/20"
              >
                {CAMPUSES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Program / Department
              </label>
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0B2545] focus:border-[#009A44] focus:outline-none focus:ring-2 focus:ring-[#009A44]/20"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Phone Number
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+92 300 0000000"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0B2545] placeholder:text-slate-400 focus:border-[#009A44] focus:outline-none focus:ring-2 focus:ring-[#009A44]/20"
            />
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-[#009A44] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#007F38] cursor-pointer disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              <span>{saving ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>
        </form>
      </div>

      <aside className="rounded-xl border border-slate-200 bg-white p-6 space-y-5 h-fit">
        <div>
          <h3 className="font-display text-sm font-bold text-[#0B2545]">
            Account Credentials
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Managed by Saylani portal administration
          </p>
        </div>

        <dl className="space-y-4 text-sm">
          <div className="flex items-start gap-3">
            <Mail className="h-4 w-4 text-slate-400 mt-0.5 shrink-0" />
            <div className="min-w-0">
              <dt className="text-xs text-slate-500">Registered Email</dt>
              <dd className="font-medium text-[#0B2545] break-all">{user.email}</dd>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Shield className="h-4 w-4 text-slate-400 mt-0.5 shrink-0" />
            <div>
              <dt className="text-xs text-slate-500">Role</dt>
              <dd className="font-semibold text-[#009A44] capitalize">{user.role}</dd>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Calendar className="h-4 w-4 text-slate-400 mt-0.5 shrink-0" />
            <div>
              <dt className="text-xs text-slate-500">Member Since</dt>
              <dd className="font-mono text-xs text-slate-700 tabular-nums">
                {formatShortDate(user.createdAt)}
              </dd>
            </div>
          </div>
        </dl>
      </aside>
    </div>
  );
}
