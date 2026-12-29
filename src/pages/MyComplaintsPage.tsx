import { useCallback, useEffect, useState } from 'react';
import { ClipboardList, Eye, FilePlus2, Search } from 'lucide-react';
import { api, formatShortDate } from '../lib/api.ts';
import {
  COMPLAINT_CATEGORIES,
  COMPLAINT_STATUSES,
  type ComplaintRecord,
} from '../types.ts';
import {
  CategoryText,
  ErrorBanner,
  PriorityText,
  StatusText,
} from '../components/StatusText.tsx';

interface MyComplaintsPageProps {
  refreshKey: number;
  onSelectComplaint: (complaint: ComplaintRecord) => void;
  onNavigateSubmit: () => void;
}

export function MyComplaintsPage({
  refreshKey,
  onSelectComplaint,
  onNavigateSubmit,
}: MyComplaintsPageProps) {
  const [complaints, setComplaints] = useState<ComplaintRecord[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [status, setStatus] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadComplaints = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getComplaints({ search, category, status });
      setComplaints(res.complaints);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load complaints.');
    } finally {
      setLoading(false);
    }
  }, [search, category, status]);

  useEffect(() => {
    const timer = window.setTimeout(loadComplaints, 180);
    return () => window.clearTimeout(timer);
  }, [loadComplaints, refreshKey]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 min-w-0">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by complaint ID or title..."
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
        </div>
      </div>

      {error && <ErrorBanner message={error} onDismiss={() => setError(null)} />}

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
          <p className="text-sm font-semibold text-[#0B2545] tabular-nums">
            {loading ? 'Loading complaints...' : `${complaints.length} Complaint${complaints.length === 1 ? '' : 's'}`}
          </p>
          <button
            type="button"
            onClick={onNavigateSubmit}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#009A44] hover:text-[#007F38] cursor-pointer whitespace-nowrap"
          >
            <FilePlus2 className="h-3.5 w-3.5" />
            <span>New Complaint</span>
          </button>
        </div>

        {loading ? (
          <div className="p-5 space-y-3">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-11 w-full animate-pulse rounded-lg bg-slate-100" />
            ))}
          </div>
        ) : complaints.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <ClipboardList className="mx-auto h-10 w-10 text-slate-300" />
            <h3 className="mt-3 font-display text-base font-bold text-[#0B2545]">
              No matching complaints found
            </h3>
            <p className="mt-1 text-sm text-slate-500 max-w-sm mx-auto">
              {search || category !== 'All' || status !== 'All'
                ? 'Try clearing your search or filters to view all submitted complaints.'
                : 'You have not submitted any complaints yet. Start by submitting your first issue.'}
            </p>
            <div className="mt-5 flex justify-center gap-3">
              {(search || category !== 'All' || status !== 'All') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setCategory('All');
                    setStatus('All');
                  }}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Clear Filters
                </button>
              )}
              <button
                type="button"
                onClick={onNavigateSubmit}
                className="inline-flex items-center gap-2 rounded-lg bg-[#009A44] px-4 py-2 text-sm font-semibold text-white hover:bg-[#007F38] cursor-pointer"
              >
                <FilePlus2 className="h-4 w-4" />
                <span>Submit Complaint</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3">Complaint ID</th>
                  <th className="px-5 py-3">Complaint Title</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">Submission Date</th>
                  <th className="px-5 py-3">Priority</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {complaints.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-5 py-3.5 font-mono text-xs font-semibold text-[#0B2545] tabular-nums whitespace-nowrap">
                      {item.ticketCode}
                    </td>
                    <td className="px-5 py-3.5 font-medium text-[#0B2545] max-w-xs truncate">
                      {item.title}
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
                      <StatusText status={item.status} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => onSelectComplaint(item)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0B2545] hover:border-[#009A44] hover:text-[#009A44] cursor-pointer whitespace-nowrap"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>View Details</span>
                      </button>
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
