import { useCallback, useEffect, useState } from 'react';
import {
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
  FilePlus2,
  Loader2,
} from 'lucide-react';
import { api, formatShortDate } from '../lib/api.ts';
import type {
  ComplaintRecord,
  StudentDashboardData,
  UserProfile,
} from '../types.ts';
import { StatCard } from '../components/StatCard.tsx';
import {
  CategoryText,
  ErrorBanner,
  PriorityText,
  StatusText,
} from '../components/StatusText.tsx';

interface StudentDashboardProps {
  user: UserProfile;
  onNavigateSubmit: () => void;
  onNavigateComplaints: () => void;
  onSelectComplaint: (complaint: ComplaintRecord) => void;
  refreshKey: number;
}

export function StudentDashboard({
  user,
  onNavigateSubmit,
  onNavigateComplaints,
  onSelectComplaint,
  refreshKey,
}: StudentDashboardProps) {
  const [data, setData] = useState<StudentDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getStudentDashboard();
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load your dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard, refreshKey]);

  const firstName = user.name.split(/\s+/)[0] || user.name;

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 rounded-2xl bg-[#0B2545] p-6 sm:flex-row sm:items-center sm:justify-between text-white">
        <div className="space-y-1.5 min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8DC63F]">
            Welcome Back
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            Assalam-o-Alaikum, {firstName}
          </h2>
          <p className="text-sm text-slate-300">
            {user.campus}
            {user.rollNumber ? ` · ${user.rollNumber}` : ''}
            {user.department ? ` · ${user.department}` : ''}
          </p>
        </div>

        <button
          type="button"
          onClick={onNavigateSubmit}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#009A44] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#007F38] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <FilePlus2 className="h-4 w-4" />
          <span>Submit Complaint</span>
        </button>
      </section>

      {error && <ErrorBanner message={error} onDismiss={() => setError(null)} />}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Complaints"
          value={loading ? '—' : data?.stats.total ?? 0}
          helper="All tickets submitted by your account"
          icon={ClipboardList}
          tone="navy"
        />
        <StatCard
          label="Pending Complaints"
          value={loading ? '—' : data?.stats.pending ?? 0}
          helper="Awaiting review by campus team"
          icon={Clock}
          tone="amber"
        />
        <StatCard
          label="In Progress"
          value={loading ? '—' : data?.stats.inProgress ?? 0}
          helper="Actively assigned for resolution"
          icon={Loader2}
          tone="blue"
        />
        <StatCard
          label="Resolved Complaints"
          value={loading ? '—' : data?.stats.resolved ?? 0}
          helper="Completed and verified issues"
          icon={CheckCircle2}
          tone="green"
        />
      </section>

      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="mb-4">
            <h3 className="font-display text-base font-bold text-[#0B2545]">
              6-Month Activity
            </h3>
            <p className="text-xs text-slate-500">
              Complaints submitted compared with resolved tickets
            </p>
          </div>
          <div className="h-64 w-full">
            {loading ? (
              <div className="h-full w-full animate-pulse rounded-lg bg-slate-100" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data?.monthlyTrend ?? []} barGap={6}>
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
                  <Bar
                    dataKey="submitted"
                    name="Submitted"
                    fill="#0B2545"
                    radius={[5, 5, 0, 0]}
                    maxBarSize={28}
                  />
                  <Bar
                    dataKey="resolved"
                    name="Resolved"
                    fill="#009A44"
                    radius={[5, 5, 0, 0]}
                    maxBarSize={28}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="mb-4">
            <h3 className="font-display text-base font-bold text-[#0B2545]">
              Complaints by Category
            </h3>
            <p className="text-xs text-slate-500">
              Breakdown across IT, Electricity, Water, Classroom, and Other
            </p>
          </div>
          <div className="h-64 w-full">
            {loading ? (
              <div className="h-full w-full animate-pulse rounded-lg bg-slate-100" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data?.categoryBreakdown ?? []} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                  <XAxis
                    type="number"
                    allowDecimals={false}
                    tick={{ fill: '#64748B', fontSize: 12 }}
                    axisLine={{ stroke: '#CBD5E1' }}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="category"
                    tick={{ fill: '#334155', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                    width={84}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '10px',
                      border: '1px solid #E2E8F0',
                      fontSize: '12px',
                    }}
                  />
                  <Bar
                    dataKey="count"
                    name="Complaints"
                    fill="#009A44"
                    radius={[0, 5, 5, 0]}
                    barSize={20}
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
              Recent Complaints
            </h3>
            <p className="text-xs text-slate-500">Latest submissions and live status updates</p>
          </div>
          <button
            type="button"
            onClick={onNavigateComplaints}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#009A44] hover:text-[#007F38] cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>View All</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {loading ? (
          <div className="p-5 space-y-3">
            {[1, 2, 3].map((row) => (
              <div key={row} className="h-11 w-full animate-pulse rounded-lg bg-slate-100" />
            ))}
          </div>
        ) : !data || data.recentComplaints.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <ClipboardList className="mx-auto h-10 w-10 text-slate-300" />
            <h4 className="mt-3 font-display text-base font-bold text-[#0B2545]">
              No complaints submitted yet
            </h4>
            <p className="mt-1 text-sm text-slate-500 max-w-sm mx-auto">
              Report an IT, classroom, water, or electricity issue and track its progress right
              from your dashboard.
            </p>
            <button
              type="button"
              onClick={onNavigateSubmit}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#009A44] px-4 py-2 text-sm font-semibold text-white hover:bg-[#007F38] cursor-pointer"
            >
              <FilePlus2 className="h-4 w-4" />
              <span>Submit First Complaint</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3">ID</th>
                  <th className="px-5 py-3">Title</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Priority</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.recentComplaints.map((item) => (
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
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0B2545] hover:border-[#009A44] hover:text-[#009A44] cursor-pointer whitespace-nowrap"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>View</span>
                      </button>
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
