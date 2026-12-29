import { useCallback, useEffect, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock,
  Eye,
  Loader2,
  Trash2,
} from 'lucide-react';
import { api, formatDurationHours, formatShortDate } from '../lib/api.ts';
import type { AdminDashboardData, ComplaintRecord } from '../types.ts';
import { StatCard } from '../components/StatCard.tsx';
import {
  CategoryText,
  ErrorBanner,
  PriorityText,
  StatusText,
} from '../components/StatusText.tsx';

interface AdminDashboardProps {
  refreshKey: number;
  onSelectComplaint: (complaint: ComplaintRecord) => void;
  onRequestDelete: (complaint: ComplaintRecord) => void;
  onNavigateAllComplaints: () => void;
  onNavigateReports: () => void;
}

export function AdminDashboard({
  refreshKey,
  onSelectComplaint,
  onRequestDelete,
  onNavigateAllComplaints,
  onNavigateReports,
}: AdminDashboardProps) {
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getAdminDashboard();
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load admin dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData, refreshKey]);

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 rounded-2xl bg-[#0B2545] p-6 sm:flex-row sm:items-center sm:justify-between text-white">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8DC63F]">
            Campus Operations Overview
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            Administration Control Desk
          </h2>
          <p className="text-sm text-slate-300 tabular-nums">
            {loading || !data
              ? 'Loading live campus summary...'
              : `${data.totalStudents} registered students · ${data.resolutionRate}% resolution rate · ${formatDurationHours(data.avgResolutionHours)} avg. turnaround`}
          </p>
        </div>

        <button
          type="button"
          onClick={onNavigateReports}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#009A44] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#007F38] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <span>View Full Reports</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </section>

      {error && <ErrorBanner message={error} onDismiss={() => setError(null)} />}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Complaints"
          value={loading ? '—' : data?.stats.total ?? 0}
          helper="Across all Saylani campuses"
          icon={ClipboardList}
          tone="navy"
        />
        <StatCard
          label="Pending Complaints"
          value={loading ? '—' : data?.stats.pending ?? 0}
          helper="Require initial review & assignment"
          icon={Clock}
          tone="amber"
        />
        <StatCard
          label="In Progress"
          value={loading ? '—' : data?.stats.inProgress ?? 0}
          helper="Currently being resolved by teams"
          icon={Loader2}
          tone="blue"
        />
        <StatCard
          label="Resolved Complaints"
          value={loading ? '—' : data?.stats.resolved ?? 0}
          helper={`${data?.resolutionRate ?? 0}% overall completion rate`}
          icon={CheckCircle2}
          tone="green"
        />
      </section>

      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="mb-4">
            <h3 className="font-display text-base font-bold text-[#0B2545]">
              Complaint Volume Trend
            </h3>
            <p className="text-xs text-slate-500">Monthly submitted vs resolved tickets</p>
          </div>
          <div className="h-64 w-full">
            {loading ? (
              <div className="h-full w-full animate-pulse rounded-lg bg-slate-100" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data?.monthlyTrend ?? []}>
                  <defs>
                    <linearGradient id="adminSubGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0B2545" stopOpacity={0.18} />
                      <stop offset="95%" stopColor="#0B2545" stopOpacity={0.01} />
                    </linearGradient>
                    <linearGradient id="adminResGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#009A44" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#009A44" stopOpacity={0.01} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="month"
                    tick={{ fill: '#64748B', fontSize: 12 }}
                    axisLine={{ stroke: '#CBD5E1' }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: '#64748B', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                    width={28}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '10px',
                      border: '1px solid #E2E8F0',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Area
                    type="monotone"
                    dataKey="submitted"
                    name="Submitted"
                    stroke="#0B2545"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#adminSubGrad)"
                  />
                  <Area
                    type="monotone"
                    dataKey="resolved"
                    name="Resolved"
                    stroke="#009A44"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#adminResGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="mb-4">
            <h3 className="font-display text-base font-bold text-[#0B2545]">
              Category Status Breakdown
            </h3>
            <p className="text-xs text-slate-500">
              Pending, in-progress, and resolved tickets by department
            </p>
          </div>
          <div className="h-64 w-full">
            {loading ? (
              <div className="h-full w-full animate-pulse rounded-lg bg-slate-100" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data?.categoryBreakdown ?? []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="category"
                    tick={{ fill: '#475569', fontSize: 12 }}
                    axisLine={{ stroke: '#CBD5E1' }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: '#64748B', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                    width={28}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '10px',
                      border: '1px solid #E2E8F0',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar
                    dataKey="pending"
                    name="Pending"
                    stackId="a"
                    fill="#D97706"
                    maxBarSize={36}
                  />
                  <Bar
                    dataKey="inProgress"
                    name="In Progress"
                    stackId="a"
                    fill="#2563EB"
                    maxBarSize={36}
                  />
                  <Bar
                    dataKey="resolved"
                    name="Resolved"
                    stackId="a"
                    fill="#009A44"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={36}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-4">
          <div>
            <h3 className="font-display text-base font-bold text-[#0B2545]">
              Latest Student Complaints
            </h3>
            <p className="text-xs text-slate-500">
              Review submissions, update statuses, or remove invalid tickets
            </p>
          </div>
          <button
            type="button"
            onClick={onNavigateAllComplaints}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#009A44] hover:text-[#007F38] cursor-pointer whitespace-nowrap"
          >
            <span>Manage All</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {loading ? (
          <div className="p-5 space-y-3">
            {[1, 2, 3, 4].map((row) => (
              <div key={row} className="h-11 w-full animate-pulse rounded-lg bg-slate-100" />
            ))}
          </div>
        ) : !data || data.recentComplaints.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-slate-500">
            No complaints have been submitted yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3">ID</th>
                  <th className="px-5 py-3">Student</th>
                  <th className="px-5 py-3">Complaint Title</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Priority</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.recentComplaints.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-5 py-3.5 font-mono text-xs font-semibold text-[#0B2545] tabular-nums whitespace-nowrap">
                      {item.ticketCode}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-[#0B2545] leading-tight">{item.studentName}</p>
                      <p className="text-xs text-slate-500 truncate max-w-[160px]">{item.campus}</p>
                    </td>
                    <td className="px-5 py-3.5 font-medium text-slate-800 max-w-xs truncate">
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
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onSelectComplaint(item)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0B2545] hover:border-[#009A44] hover:text-[#009A44] cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>Manage</span>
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
      </section>
    </div>
  );
}
