import { useEffect, useState } from 'react';
import {
  Building2,
  Calendar,
  CheckCircle2,
  Hash,
  Mail,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { formatDateTime } from '../lib/api.ts';
import {
  COMPLAINT_STATUSES,
  type ComplaintRecord,
  type ComplaintStatus,
  type UserRole,
} from '../types.ts';
import { CategoryText, ErrorBanner, PriorityText, StatusText } from './StatusText.tsx';

interface ComplaintDetailModalProps {
  complaint: ComplaintRecord | null;
  role: UserRole;
  onClose: () => void;
  onUpdateStatus?: (id: string, status: ComplaintStatus, adminNote: string) => Promise<void>;
  onRequestDelete?: (complaint: ComplaintRecord) => void;
}

export function ComplaintDetailModal({
  complaint,
  role,
  onClose,
  onUpdateStatus,
  onRequestDelete,
}: ComplaintDetailModalProps) {
  const [status, setStatus] = useState<ComplaintStatus>('Pending');
  const [adminNote, setAdminNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (complaint) {
      setStatus(complaint.status);
      setAdminNote(complaint.adminNote);
      setSaveMessage(null);
      setError(null);
    }
  }, [complaint]);

  if (!complaint) return null;

  async function handleSave() {
    if (!complaint || !onUpdateStatus) return;
    setSaving(true);
    setError(null);
    setSaveMessage(null);
    try {
      await onUpdateStatus(complaint.id, status, adminNote);
      setSaveMessage('Complaint status updated successfully.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update complaint status.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-[#0B2545]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="complaint-detail-title"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-xl flex-col bg-white shadow-2xl border-l border-slate-200 animate-portal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-mono font-semibold text-[#0B2545]">
                {complaint.ticketCode}
              </span>
              <span aria-hidden="true">·</span>
              <CategoryText category={complaint.category} />
              <span aria-hidden="true">·</span>
              <PriorityText priority={complaint.priority} />
            </div>
            <h2
              id="complaint-detail-title"
              className="mt-1.5 font-display text-lg font-bold text-[#0B2545] leading-snug"
            >
              {complaint.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer shrink-0"
            aria-label="Close complaint details"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Current Status
            </span>
            <StatusText status={complaint.status} />
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3.5 text-sm">
            <div className="flex items-start gap-2.5">
              <User className="h-4 w-4 text-slate-400 mt-0.5 shrink-0" />
              <div className="min-w-0">
                <dt className="text-xs text-slate-500">Student Name</dt>
                <dd className="font-medium text-[#0B2545] truncate">{complaint.studentName}</dd>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Mail className="h-4 w-4 text-slate-400 mt-0.5 shrink-0" />
              <div className="min-w-0">
                <dt className="text-xs text-slate-500">Email</dt>
                <dd className="font-medium text-[#0B2545] truncate">{complaint.email}</dd>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Hash className="h-4 w-4 text-slate-400 mt-0.5 shrink-0" />
              <div className="min-w-0">
                <dt className="text-xs text-slate-500">Roll Number</dt>
                <dd className="font-mono text-[13px] font-medium text-[#0B2545]">
                  {complaint.rollNumber || '—'}
                </dd>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Building2 className="h-4 w-4 text-slate-400 mt-0.5 shrink-0" />
              <div className="min-w-0">
                <dt className="text-xs text-slate-500">Campus</dt>
                <dd className="font-medium text-[#0B2545] truncate">{complaint.campus}</dd>
              </div>
            </div>
            <div className="flex items-start gap-2.5 sm:col-span-2">
              <Calendar className="h-4 w-4 text-slate-400 mt-0.5 shrink-0" />
              <div>
                <dt className="text-xs text-slate-500">Submitted & Last Updated</dt>
                <dd className="text-[13px] text-slate-700 tabular-nums">
                  {formatDateTime(complaint.createdAt)} · Updated {formatDateTime(complaint.updatedAt)}
                </dd>
              </div>
            </div>
          </dl>

          <section>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Complaint Description
            </h3>
            <p className="mt-2 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-sm leading-relaxed text-slate-700 whitespace-pre-wrap">
              {complaint.description}
            </p>
          </section>

          {role === 'admin' && onUpdateStatus ? (
            <section className="rounded-xl border border-slate-200 bg-white p-4 space-y-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#0B2545]">
                Update Resolution Status
              </h3>

              {error && <ErrorBanner message={error} onDismiss={() => setError(null)} />}
              {saveMessage && (
                <div className="flex items-center gap-2 rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-medium text-emerald-800">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{saveMessage}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">
                  Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ComplaintStatus)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-[#0B2545] focus:border-[#009A44] focus:outline-none focus:ring-2 focus:ring-[#009A44]/20"
                >
                  {COMPLAINT_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">
                  Administrative Remarks
                </label>
                <textarea
                  rows={3}
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  placeholder="Share action taken, technician assignment, or resolution details..."
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B2545] placeholder:text-slate-400 focus:border-[#009A44] focus:outline-none focus:ring-2 focus:ring-[#009A44]/20"
                />
              </div>

              <div className="flex items-center justify-between gap-3 pt-1">
                {onRequestDelete ? (
                  <button
                    type="button"
                    onClick={() => onRequestDelete(complaint)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 cursor-pointer whitespace-nowrap"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete</span>
                  </button>
                ) : (
                  <div />
                )}

                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving}
                  className="rounded-lg bg-[#009A44] px-4 py-2 text-sm font-semibold text-white hover:bg-[#007F38] cursor-pointer whitespace-nowrap disabled:opacity-60"
                >
                  {saving ? 'Updating...' : 'Save Status Update'}
                </button>
              </div>
            </section>
          ) : (
            complaint.adminNote && (
              <section>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Latest Administrative Note
                </h3>
                <p className="mt-2 rounded-xl border border-emerald-200/80 bg-emerald-50/50 p-4 text-sm leading-relaxed text-emerald-950">
                  {complaint.adminNote}
                </p>
              </section>
            )
          )}

          <section>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
              Activity Timeline
            </h3>
            <ol className="relative space-y-4 border-l border-slate-200 pl-5 ml-1.5">
              {complaint.timeline.map((event) => (
                <li key={event.id} className="relative">
                  <span
                    className="absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#009A44]"
                    aria-hidden="true"
                  />
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-xs font-bold text-[#0B2545]">
                      {event.status}
                      <span className="font-normal text-slate-500">
                        {' '}
                        · {event.actorName}
                      </span>
                    </span>
                    <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                      {formatDateTime(event.timestamp)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{event.note}</p>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <div className="border-t border-slate-200 bg-slate-50/60 px-6 py-3.5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 cursor-pointer whitespace-nowrap"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
