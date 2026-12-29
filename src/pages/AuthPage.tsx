import { useEffect, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Loader2,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { api, setAuthToken } from '../lib/api.ts';
import type { UserProfile, UserRole } from '../types.ts';
import { SaylaniLogo } from '../components/SaylaniLogo.tsx';
import { ErrorBanner } from '../components/StatusText.tsx';

const CAMPUSES = [
  'Bahadurabad Head Office',
  'Gulshan Campus',
  'North Karachi Campus',
  'Paposh Campus',
  'Korangi Campus',
  'Numaish Campus',
];

const DEPARTMENTS = [
  'Web & Mobile App Dev',
  'AI & Data Science',
  'Graphic Design & UI',
  'Cloud & DevOps',
  'Python Programming',
  'Flutter Development',
  'Cyber Security',
];

interface AuthPageProps {
  onAuthenticated: (user: UserProfile) => void;
}

export function AuthPage({ onAuthenticated }: AuthPageProps) {
  const [role, setRole] = useState<UserRole>('student');
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [hasAdmin, setHasAdmin] = useState<boolean | null>(null);
  const [adminRestricted, setAdminRestricted] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [rollNumber, setRollNumber] = useState('');
  const [campus, setCampus] = useState(CAMPUSES[0]);
  const [department, setDepartment] = useState(DEPARTMENTS[0]);
  const [phone, setPhone] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    let active = true;
    api
      .getSetupStatus()
      .then((res) => {
        if (!active) return;
        setHasAdmin(res.hasAdmin);
        setAdminRestricted(res.adminEmailRestricted);
      })
      .catch(() => {
        if (!active) return;
        setHasAdmin(true);
      });
    return () => {
      active = false;
    };
  }, []);

  function switchRole(nextRole: UserRole) {
    setRole(nextRole);
    setError(null);
    setFieldErrors({});
    if (nextRole === 'admin') {
      setMode(hasAdmin === false ? 'signup' : 'login');
    } else {
      setMode('login');
    }
  }

  function switchMode(nextMode: 'login' | 'signup') {
    setMode(nextMode);
    setError(null);
    setFieldErrors({});
  }

  function validate(): boolean {
    const errs: Record<string, string> = {};
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (mode === 'signup' && name.trim().length < 2) {
      errs.name = 'Please enter your full name (at least 2 characters).';
    }
    if (!emailPattern.test(email.trim())) {
      errs.email = 'Please enter a valid email address.';
    }
    if (mode === 'login') {
      if (!password) errs.password = 'Password is required.';
    } else {
      const minLen = role === 'admin' ? 8 : 6;
      if (password.length < minLen) {
        errs.password = `Password must be at least ${minLen} characters.`;
      }
      if (password !== confirmPassword) {
        errs.confirmPassword = 'Passwords do not match.';
      }
    }

    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!validate()) return;

    setSubmitting(true);
    try {
      if (mode === 'login') {
        const res = await api.login({ email: email.trim(), password, role });
        setAuthToken(res.token);
        onAuthenticated(res.user);
      } else if (role === 'admin') {
        const res = await api.bootstrapAdmin({
          name: name.trim(),
          email: email.trim(),
          password,
          campus,
          phone: phone.trim(),
        });
        setAuthToken(res.token);
        onAuthenticated(res.user);
      } else {
        const res = await api.registerStudent({
          name: name.trim(),
          email: email.trim(),
          password,
          rollNumber: rollNumber.trim(),
          campus,
          department,
          phone: phone.trim(),
        });
        setAuthToken(res.token);
        onAuthenticated(res.user);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to complete authentication.');
    } finally {
      setSubmitting(false);
    }
  }

  const isAdminSetup = role === 'admin' && hasAdmin === false && mode === 'signup';

  return (
    <div className="min-h-screen bg-[#F6F8F7] flex flex-col lg:flex-row">
      <section className="relative flex flex-col justify-between bg-[#0B2545] px-8 py-10 text-white lg:w-[44%] lg:px-14 lg:py-14 overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 opacity-15"
          aria-hidden="true"
          style={{
            backgroundImage:
              'radial-gradient(circle at 18% 18%, #8DC63F 0%, transparent 45%), radial-gradient(circle at 86% 82%, #009A44 0%, transparent 48%)',
          }}
        />

        <div className="relative z-10">
          <SaylaniLogo
            variant="dark"
            size="lg"
            subtitle="Saylani Welfare International Trust · SMIT"
          />
        </div>

        <div className="relative z-10 my-10 lg:my-0 space-y-6">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8DC63F]">
            Campus Support & Grievance Redressal
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight leading-[1.15] text-white">
            Saylani Student Complaint Management System
          </h1>
          <p className="text-sm sm:text-base leading-relaxed text-slate-300 max-w-md">
            A dedicated digital desk connecting students across Saylani campuses directly with
            facilities, IT support, and academic administration.
          </p>

          <ul className="space-y-3.5 pt-2">
            {[
              'Submit IT, electricity, water, and classroom complaints in seconds.',
              'Track every stage from Pending to Resolved with full timeline history.',
              'Role-protected administration console with campus analytics and reports.',
            ].map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm text-slate-200">
                <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-[#8DC63F] mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative z-10 border-t border-white/10 pt-5 text-xs text-slate-400">
          Saylani Welfare International Trust · Student Services Portal
        </div>
      </section>

      <section className="flex flex-1 items-center justify-center px-4 py-10 sm:px-8 lg:px-14">
        <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
          <div className="flex items-center justify-between gap-3 mb-6 lg:hidden">
            <SaylaniLogo variant="light" size="md" />
          </div>

          <div className="mb-6">
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#0B2545]">
              {isAdminSetup
                ? 'Initial Admin Setup'
                : mode === 'signup'
                  ? 'Create Student Account'
                  : role === 'admin'
                    ? 'Administrator Sign In'
                    : 'Student Sign In'}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {isAdminSetup
                ? 'Register the primary administrator account to unlock campus management.'
                : mode === 'signup'
                  ? 'Register with your student details to submit and track complaints.'
                  : 'Enter your credentials to access your dashboard.'}
            </p>
          </div>

          <div
            className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1 mb-5"
            role="tablist"
            aria-label="Select portal role"
          >
            <button
              type="button"
              role="tab"
              aria-selected={role === 'student'}
              onClick={() => switchRole('student')}
              className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                role === 'student'
                  ? 'bg-white text-[#0B2545] shadow-xs'
                  : 'text-slate-600 hover:text-[#0B2545]'
              }`}
            >
              <GraduationCap className="h-4 w-4 shrink-0" />
              <span>Student</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={role === 'admin'}
              onClick={() => switchRole('admin')}
              className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                role === 'admin'
                  ? 'bg-white text-[#0B2545] shadow-xs'
                  : 'text-slate-600 hover:text-[#0B2545]'
              }`}
            >
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span>Admin</span>
            </button>
          </div>

          {(role === 'student' || hasAdmin === false) && (
            <div className="flex items-center gap-6 border-b border-slate-200 mb-5 text-sm">
              <button
                type="button"
                onClick={() => switchMode('login')}
                className={`pb-2.5 font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                  mode === 'login'
                    ? 'border-[#009A44] text-[#0B2545]'
                    : 'border-transparent text-slate-500 hover:text-[#0B2545]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => switchMode('signup')}
                className={`pb-2.5 font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                  mode === 'signup'
                    ? 'border-[#009A44] text-[#0B2545]'
                    : 'border-transparent text-slate-500 hover:text-[#0B2545]'
                }`}
              >
                {role === 'admin' ? 'Create Initial Admin' : 'Create Account'}
              </button>
            </div>
          )}

          {isAdminSetup && (
            <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-xs leading-relaxed text-emerald-900">
              <div className="flex items-center gap-2 font-semibold mb-0.5">
                <Lock className="h-3.5 w-3.5 shrink-0" />
                <span>One-time Administrator Registration</span>
              </div>
              <p>
                No administrator account exists yet. Set your own email and strong password below
                to initialize the admin console
                {adminRestricted ? ' using the authorized administrator email.' : '.'}
              </p>
            </div>
          )}

          {error && (
            <div className="mb-5">
              <ErrorBanner message={error} onDismiss={() => setError(null)} />
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={role === 'admin' ? 'Dr. Muhammad Tariq' : 'Ayesha Siddiqui'}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0B2545] placeholder:text-slate-400 focus:border-[#009A44] focus:outline-none focus:ring-2 focus:ring-[#009A44]/20"
                />
                {fieldErrors.name && (
                  <p className="mt-1 text-xs text-rose-600">{fieldErrors.name}</p>
                )}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                placeholder={
                  role === 'admin' ? 'admin@saylani-campus.org' : 'student@saylani-campus.org'
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0B2545] placeholder:text-slate-400 focus:border-[#009A44] focus:outline-none focus:ring-2 focus:ring-[#009A44]/20"
              />
              {fieldErrors.email && (
                <p className="mt-1 text-xs text-rose-600">{fieldErrors.email}</p>
              )}
            </div>

            {mode === 'signup' && role === 'student' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Roll Number
                  </label>
                  <input
                    type="text"
                    value={rollNumber}
                    onChange={(e) => setRollNumber(e.target.value)}
                    placeholder="SMIT-WMA-2045"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono text-[#0B2545] placeholder:text-slate-400 focus:border-[#009A44] focus:outline-none focus:ring-2 focus:ring-[#009A44]/20"
                  />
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
              </div>
            )}

            {mode === 'signup' && (
              <div className={`grid grid-cols-1 ${role === 'student' ? 'sm:grid-cols-2' : ''} gap-4`}>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Campus
                  </label>
                  <select
                    value={campus}
                    onChange={(e) => setCampus(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-[#0B2545] focus:border-[#009A44] focus:outline-none focus:ring-2 focus:ring-[#009A44]/20"
                  >
                    {CAMPUSES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                {role === 'student' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Program / Department
                    </label>
                    <select
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-[#0B2545] focus:border-[#009A44] focus:outline-none focus:ring-2 focus:ring-[#009A44]/20"
                    >
                      {DEPARTMENTS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  placeholder={
                    mode === 'signup'
                      ? role === 'admin'
                        ? 'Minimum 8 characters'
                        : 'Minimum 6 characters'
                      : 'Enter your password'
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white pl-3.5 pr-11 py-2.5 text-sm text-[#0B2545] placeholder:text-slate-400 focus:border-[#009A44] focus:outline-none focus:ring-2 focus:ring-[#009A44]/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-[#0B2545] cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {fieldErrors.password && (
                <p className="mt-1 text-xs text-rose-600">{fieldErrors.password}</p>
              )}
            </div>

            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Confirm Password
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    autoComplete="new-password"
                    placeholder="Re-enter your password"
                    className="w-full rounded-lg border border-slate-300 bg-white pl-3.5 pr-11 py-2.5 text-sm text-[#0B2545] placeholder:text-slate-400 focus:border-[#009A44] focus:outline-none focus:ring-2 focus:ring-[#009A44]/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-[#0B2545] cursor-pointer"
                    aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {fieldErrors.confirmPassword && (
                  <p className="mt-1 text-xs text-rose-600">{fieldErrors.confirmPassword}</p>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#009A44] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#007F38] transition-colors cursor-pointer disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>
                {submitting
                  ? 'Please wait...'
                  : isAdminSetup
                    ? 'Create Administrator Account'
                    : mode === 'signup'
                      ? 'Create Student Account'
                      : `Sign In as ${role === 'admin' ? 'Admin' : 'Student'}`}
              </span>
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-slate-500">
            {role === 'student' && mode === 'login' ? (
              <>
                New to Saylani portal?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('signup')}
                  className="font-semibold text-[#009A44] hover:underline cursor-pointer"
                >
                  Create a student account
                </button>
              </>
            ) : role === 'student' && mode === 'signup' ? (
              <>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="font-semibold text-[#009A44] hover:underline cursor-pointer"
                >
                  Sign in
                </button>
              </>
            ) : (
              'Protected administrator access for Saylani campus staff.'
            )}
          </p>
        </div>
      </section>
    </div>
  );
}
