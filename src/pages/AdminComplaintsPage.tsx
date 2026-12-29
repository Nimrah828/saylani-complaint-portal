import { useCallback, useEffect, useState } from 'react';
import { ClipboardList, Download, Eye, Search, Trash2 } from 'lucide-react';
import { api, formatShortDate } from '../lib/api.ts';
import {
  COMPLAINT_CATEGORIES,
  COMPLAINT_PRIORITIES,
  COMPLAINT_STATUSES,
  type ComplaintRecord,
  type ComplaintStatus,
} from '../types.ts';
import { CategoryText, ErrorBanner, PriorityText } from '../components/StatusText.tsx';

function csvCell(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replaceAll('"', '""')}"`;
}

export function exportComplaintsToCsv(rows: ComplaintRecord[], filename: string): void {
  const headers = [
    'Complaint ID',
    'Title',
    'Student Name',
    'Email',
    'Roll Number',
    'Campus',
    'Category',
    'Priority',
    'Status',
    'Submitted Date',
    'Admin Note',
  ];
  const lines = [
    headers.map(csvCell).join(','),
    ...rows.map((r) =>
      [
        r.ticketCode,
        r.title,
        r.studentName,
        r.email,
        r.rollNumber,
        r.campus,
        r.category,
        r.priority,
        r.status,
        formatShortDate(r.createdAt),
        r.adminNote,
      ]
        .map(csvCell)
        .join(','),
    ),
  ];

  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

interface AdminComplaintsPageProps {
  refreshKey: number;
  onSelectComplaint: (complaint: ComplaintRecord) => void;
  onQuickStatusChange: (id: string, status: ComplaintStatus) => Promise<void>;
  onRequestDelete: (complaint: ComplaintRecord) => void;
}

export function AdminComplaintsPage({
  refreshKey,
  onSelectComplaint,
  onQuickStatusChange,
  onRequestDelete,
}: AdminComplaintsPageProps) {
  const [complaints, setComplaints] = useState<ComplaintRecord[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [status, setStatus] = useState('All');
  const [priority, setPriority] = useState('All');
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadComplaints = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getComplaints({ search, category, status, priority });
      setComplaints(res.complaints);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load complaints.');
    } finally {
      setLoading(false);
    }
  }, [search, category, status, priority]);

  useEffect(() => {
    const timer = window.setTimeout(loadComplaints, 180);
    return () => window.clearTimeout(timer);
  }, [loadComplaints, refreshKey]);

  async function handleStatusSelect(id: string, nextStatus: ComplaintStatus) {
    setUpdatingId(id);
    setError(null);
    try {
      await onQuickStatusChange(id, nextStatus);
      setComplaints((prev) =>
        prev.map((c) => (c.id === id ? { ...c, status: nextStatus } : c)),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update status.');
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1 min-w-0">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by ID, title, student name, email, or campus..."
              className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3.5 py-2 text-sm text-[#0B2545] placeholder:text-slate-400 focus:border-[#009A44] focus:outline-none focus:ring-2 focus:ring-[#009A44]/20"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Filter by category"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B2545] focus:border-[#009A44] focus:outline-none focus:ring-2 focus:ring-[#009A44]/20"
            >
              <option value="All">All Categories</option>
              {COMPLAINT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              aria-label="Filter by status"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B2545] focus:border-[#009A44] focus:outline-none focus:ring-2 focus:ring-[#009A44]/20"
            >
              <option value="All">All Statuses</option>
              {COMPLAINT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              aria-label="Filter by priority"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B2545] focus:border-[#009A44] focus:outline-none focus:ring-2 focus:ring-[#009A44]/20"
            >
              <option value="All">All Priorities</option>
              {COMPLAINT_PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {error && <ErrorBanner message={error} onDismiss={() => setError(null)} />}

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5">
          <p className="text-sm font-semibold text-[#0B2545] tabular-nums">
            {loading
              ? 'Loading complaints...'
              : `${complaints.length} Matching Complaint${complaints.length === 1 ? '' : 's'}`}
          </p>

          <div className="flex items-center gap-2.5">
            {(search || category !== 'All' || status !== 'All' || priority !== 'All') && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setCategory('All');
                  setStatus('All');
                  setPriority('All');
                }}
                className="text-xs font-semibold text-slate-600 hover:text-[#0B2545] cursor-pointer whitespace-nowrap"
              >
                Reset Filters
              </button>
            )}
            <button
              type="button"
              onClick={() => exportComplaintsToCsv(complaints, 'saylani-complaints.csv')}
              disabled={complaints.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0B2545] hover:border-[#009A44] hover:text-[#009A44] cursor-pointer whitespace-nowrap disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {loading ? (
          <div className="p-5 space-y-3">
            {[1, 2, 3, 4, 5].map((row) => (
              <div key={row} className="h-12 w-full animate-pulse rounded-lg bg-slate-100" />
            ))}
          </div>
        ) : complaints.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <ClipboardList className="mx-auto h-10 w-10 text-slate-300" />
            <h3 className="mt-3 font-display text-base font-bold text-[#0B2545]">
              No complaints match your filters
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Adjust your search text or reset filters to see all student complaints.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] text-left text-sm">
              <thead className="bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3">ID</th>
                  <th className="px-5 py-3">Student</th>
                  <th className="px-5 py-3">Complaint Title</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Priority</th>
                  <th className="px-5 py-3">Update Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {complaints.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-5 py-3.5 font-mono text-xs font-semibold text-[#0B2545] tabular-nums whitespace-nowrap">
                      {item.ticketCode}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-[#0B2545] leading-tight">
                        {item.studentName}
                      </p>
                      <p className="text-xs text-slate-500 truncate max-w-[170px]">{item.email}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-slate-800 max-w-xs truncate">{item.title}</p>
                      <p className="text-xs text-slate-500">{item.campus}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <CategoryText category={item.category} />
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
                      {formatShortDate(item.createdAt)}
                    </td>
                    <td className="px-5 py-3.5">
                      <PriorityText priority={item.priority} />
                    </td>
                    <td className="px-5 py-3.5">
                      <select
                        value={item.status}
                        disabled={updatingId === item.id}
                        aria-label={`Status for ${item.ticketCode}`}
                        onChange={(e) =>
                          handleStatusSelect(item.id, e.target.value as ComplaintStatus)
                        }
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0B2545] focus:border-[#009A44] focus:outline-none focus:ring-2 focus:ring-[#009A44]/20 disabled:opacity-60"
                      >
                        {COMPLAINT_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onSelectComplaint(item)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0B2545] hover:border-[#009A44] hover:text-[#009A44] cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>Details</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onRequestDelete(item)}
                          aria-label={`Delete ${item.ticketCode}`}
                          className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
