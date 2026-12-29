import { useState, type FormEvent } from 'react';
import { CheckCircle2, Loader2, Send } from 'lucide-react';
import { api } from '../lib/api.ts';
import {
  COMPLAINT_CATEGORIES,
  COMPLAINT_PRIORITIES,
  type ComplaintCategory,
  type ComplaintPriority,
  type ComplaintRecord,
  type UserProfile,
} from '../types.ts';
import { ErrorBanner } from '../components/StatusText.tsx';

interface SubmitComplaintPageProps {
  user: UserProfile;
  onSubmitted: (complaint: ComplaintRecord) => void;
  onViewMyComplaints: () => void;
}

export function SubmitComplaintPage({
  user,
  onSubmitted,
  onViewMyComplaints,
}: SubmitComplaintPageProps) {
  const [title, setTitle] = useState('');
  const [studentName, setStudentName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [category, setCategory] = useState<ComplaintCategory>('IT');
  const [priority, setPriority] = useState<ComplaintPriority>('Medium');
  const [description, setDescription] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [created, setCreated] = useState<ComplaintRecord | null>(null);

  function validate(): boolean {
    const errs: Record<string, string> = {};
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (title.trim().length < 5) {
      errs.title = 'Please enter a descriptive title (at least 5 characters).';
    }
    if (studentName.trim().length < 2) {
      errs.studentName = 'Student name is required.';
    }
    if (!emailPattern.test(email.trim())) {
      errs.email = 'Please enter a valid email address.';
    }
    if (description.trim().length < 15) {
      errs.description = 'Please describe the issue in at least 15 characters.';
    }

    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setCreated(null);

    if (!validate()) return;

    setSubmitting(true);
    try {
      const res = await api.createComplaint({
        title: title.trim(),
        studentName: studentName.trim(),
        email: email.trim(),
        category,
        priority,
        description: description.trim(),
      });
      setCreated(res.complaint);
      onSubmitted(res.complaint);
      setTitle('');
      setDescription('');
      setCategory('IT');
      setPriority('Medium');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit complaint.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="mb-6">
          <h2 className="font-display text-xl font-bold text-[#0B2545]">
            Register a Campus Complaint
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Provide clear location and issue details so our team can assign the right department
            promptly.
          </p>
        </div>

        {created && (
          <div className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50/80 p-4 text-sm text-emerald-900">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-[#009A44] mt-0.5" />
              <div className="space-y-1.5">
                <p className="font-semibold">
                  Complaint submitted successfully — Ticket{' '}
                  <span className="font-mono">{created.ticketCode}</span>
                </p>
                <p className="text-xs text-emerald-800">
                  Your complaint is currently marked as Pending and has been routed to campus
                  administration.
                </p>
                <button
                  type="button"
                  onClick={onViewMyComplaints}
                  className="text-xs font-semibold text-[#007F38] underline hover:text-[#0B2545] cursor-pointer"
                >
                  Track in My Complaints
                </button>
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="mb-6">
            <ErrorBanner message={error} onDismiss={() => setError(null)} />
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Complaint Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Projector HDMI port not working in Lab 04"
              maxLength={160}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0B2545] placeholder:text-slate-400 focus:border-[#009A44] focus:outline-none focus:ring-2 focus:ring-[#009A44]/20"
            />
            {fieldErrors.title && (
              <p className="mt-1 text-xs text-rose-600">{fieldErrors.title}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Student Name
              </label>
              <input
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0B2545] focus:border-[#009A44] focus:outline-none focus:ring-2 focus:ring-[#009A44]/20"
              />
              {fieldErrors.studentName && (
                <p className="mt-1 text-xs text-rose-600">{fieldErrors.studentName}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0B2545] focus:border-[#009A44] focus:outline-none focus:ring-2 focus:ring-[#009A44]/20"
              />
              {fieldErrors.email && (
                <p className="mt-1 text-xs text-rose-600">{fieldErrors.email}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ComplaintCategory)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0B2545] focus:border-[#009A44] focus:outline-none focus:ring-2 focus:ring-[#009A44]/20"
              >
                {COMPLAINT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Priority Level
              </label>
              <div className="grid grid-cols-3 gap-2">
                {COMPLAINT_PRIORITIES.map((p) => {
                  const active = priority === p;
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPriority(p)}
                      className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? p === 'High'
                            ? 'border-rose-600 bg-rose-600 text-white'
                            : p === 'Medium'
                              ? 'border-amber-600 bg-amber-600 text-white'
                              : 'border-[#0B2545] bg-[#0B2545] text-white'
                          : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {p}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-slate-700">
                Complaint Description
              </label>
              <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                {description.length}/2000
              </span>
            </div>
            <textarea
              rows={6}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={2000}
              placeholder="Include room/lab number, floor, equipment details, and when the issue started..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0B2545] placeholder:text-slate-400 focus:border-[#009A44] focus:outline-none focus:ring-2 focus:ring-[#009A44]/20"
            />
            {fieldErrors.description && (
              <p className="mt-1 text-xs text-rose-600">{fieldErrors.description}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setTitle('');
                setDescription('');
                setError(null);
                setFieldErrors({});
              }}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Clear Form
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-lg bg-[#009A44] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#007F38] transition-colors cursor-pointer disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              <span>{submitting ? 'Submitting...' : 'Submit Complaint'}</span>
            </button>
          </div>
        </form>
      </div>

      <aside className="space-y-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
          <h3 className="font-display text-sm font-bold text-[#0B2545]">
            Submission Guidelines
          </h3>
          <ul className="space-y-2.5 text-xs leading-relaxed text-slate-600">
            <li>Include exact lab, classroom, or floor number for faster on-site inspection.</li>
            <li>Select High priority only for safety hazards or class-blocking outages.</li>
            <li>Each submission receives a unique ticket reference code for status tracking.</li>
            <li>Duplicate tickets are merged to keep response queues clear for all students.</li>
          </ul>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
          <h3 className="font-display text-sm font-bold text-[#0B2545]">
            Typical Resolution Windows
          </h3>
          <dl className="divide-y divide-slate-100 text-xs">
            <div className="flex items-center justify-between py-2">
              <dt className="font-semibold text-rose-700">High Priority</dt>
              <dd className="font-mono text-slate-600 tabular-nums">Within 24 hrs</dd>
            </div>
            <div className="flex items-center justify-between py-2">
              <dt className="font-semibold text-amber-700">Medium Priority</dt>
              <dd className="font-mono text-slate-600 tabular-nums">2 – 3 business days</dd>
            </div>
            <div className="flex items-center justify-between py-2">
              <dt className="font-semibold text-slate-600">Low Priority</dt>
              <dd className="font-mono text-slate-600 tabular-nums">3 – 5 business days</dd>
            </div>
          </dl>
        </div>
      </aside>
    </div>
  );
}
