import { useCallback, useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Download,
  Printer,
  Users,
} from 'lucide-react';
import { api, formatDurationHours } from '../lib/api.ts';
import type { AdminReportData } from '../types.ts';
import { StatCard } from '../components/StatCard.tsx';
import { ErrorBanner } from '../components/StatusText.tsx';
import { exportComplaintsToCsv } from './AdminComplaintsPage.tsx';

const PRIORITY_COLORS: Record<string, string> = {
  High: '#DC2626',
  Medium: '#D97706',
  Low: '#0B2545',
};

export function ReportsPage({ refreshKey }: { refreshKey: number }) {
  const [data, setData] = useState<AdminReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadReports = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getAdminReports();
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate reports.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReports();
  }, [loadReports, refreshKey]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between no-print">
        <div>
          <h2 className="font-display text-lg font-bold text-[#0B2545]">
            Executive Complaint Analytics Report
          </h2>
          <p className="text-xs text-slate-500">
            Campus resolution performance, category volume, and priority exposure
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#0B2545] hover:bg-slate-50 cursor-pointer whitespace-nowrap"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Print Report</span>
          </button>
          <button
            type="button"
            disabled={!data || data.complaints.length === 0}
            onClick={() =>
              data && exportComplaintsToCsv(data.complaints, 'saylani-analytics-report.csv')
            }
            className="inline-flex items-center gap-2 rounded-lg bg-[#009A44] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#007F38] cursor-pointer whitespace-nowrap disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download CSV</span>
          </button>
        </div>
      </div>

      {error && <ErrorBanner message={error} onDismiss={() => setError(null)} />}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Resolution Rate"
          value={loading ? '—' : `${data?.resolutionRate ?? 0}%`}
          helper={`${data?.stats.resolved ?? 0} of ${data?.stats.total ?? 0} resolved`}
          icon={CheckCircle2}
          tone="green"
        />
        <StatCard
          label="Avg. Resolution Time"
          value={loading ? '—' : formatDurationHours(data?.avgResolutionHours ?? 0)}
          helper="Mean turnaround on resolved tickets"
          icon={Clock}
          tone="blue"
        />
        <StatCard
          label="High-Priority Open"
          value={loading ? '—' : data?.highPriorityOpen ?? 0}
          helper="Unresolved urgent tickets"
          icon={AlertTriangle}
          tone="amber"
        />
        <StatCard
          label="Registered Students"
          value={loading ? '—' : data?.totalStudents ?? 0}
          helper="Active student directory total"
          icon={Users}
          tone="navy"
        />
      </section>

      <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-5">
          <div className="mb-4">
            <h3 className="font-display text-base font-bold text-[#0B2545]">
              Campus Performance Comparison
            </h3>
            <p className="text-xs text-slate-500">Resolved vs open tickets across campuses</p>
          </div>
          <div className="h-64 w-full">
            {loading ? (
              <div className="h-full w-full animate-pulse rounded-lg bg-slate-100" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data?.campusBreakdown ?? []} barGap={6}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="campus"
                    tick={{ fill: '#475569', fontSize: 11 }}
                    axisLine={{ stroke: '#CBD5E1' }}
                    tickLine={false}
                    interval={0}
                    tickFormatter={(val: string) =>
                      val.length > 16 ? `${val.slice(0, 15)}…` : val
                    }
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
                    dataKey="resolved"
                    name="Resolved"
                    fill="#009A44"
                    radius={[5, 5, 0, 0]}
                    maxBarSize={32}
                  />
                  <Bar
                    dataKey="pending"
                    name="Open"
                    fill="#0B2545"
                    radius={[5, 5, 0, 0]}
                    maxBarSize={32}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="mb-4">
            <h3 className="font-display text-base font-bold text-[#0B2545]">
              Priority Mix
            </h3>
            <p className="text-xs text-slate-500">Share of complaints by urgency</p>
          </div>
          <div className="h-64 w-full">
            {loading ? (
              <div className="h-full w-full animate-pulse rounded-lg bg-slate-100" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data?.priorityBreakdown ?? []}
                    dataKey="count"
                    nameKey="priority"
                    innerRadius={52}
                    outerRadius={82}
                    paddingAngle={3}
                  >
                    {(data?.priorityBreakdown ?? []).map((entry) => (
                      <Cell
                        key={entry.priority}
                        fill={PRIORITY_COLORS[entry.priority] ?? '#64748B'}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: '10px',
                      border: '1px solid #E2E8F0',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="border-b border-slate-200 px-5 py-4">
          <h3 className="font-display text-base font-bold text-[#0B2545]">
            Category Resolution Matrix
          </h3>
          <p className="text-xs text-slate-500">Status distribution per complaint category</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead className="bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3 text-right">Total</th>
                <th className="px-5 py-3 text-right">Pending</th>
                <th className="px-5 py-3 text-right">In Progress</th>
                <th className="px-5 py-3 text-right">Resolved</th>
                <th className="px-5 py-3 text-right">Completion Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums">
              {(data?.categoryBreakdown ?? []).map((row) => {
                const rate = row.count > 0 ? Math.round((row.resolved / row.count) * 100) : 0;
                return (
                  <tr key={row.category} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3 font-semibold text-[#0B2545]">{row.category}</td>
                    <td className="px-5 py-3 text-right font-mono text-xs font-semibold text-[#0B2545]">
                      {row.count}
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-xs text-amber-700">
                      {row.pending}
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-xs text-blue-700">
                      {row.inProgress}
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-xs text-emerald-700">
                      {row.resolved}
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-xs font-semibold text-[#0B2545]">
                      {rate}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
