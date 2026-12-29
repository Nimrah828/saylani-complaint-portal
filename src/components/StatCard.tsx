import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: number | string;
  helper: string;
  icon: LucideIcon;
  tone?: 'navy' | 'amber' | 'blue' | 'green';
}

const TONE_MAP = {
  navy: 'bg-[#0B2545]/8 text-[#0B2545]',
  amber: 'bg-amber-50 text-amber-700',
  blue: 'bg-blue-50 text-blue-700',
  green: 'bg-[#009A44]/10 text-[#007F38]',
};

export function StatCard({ label, value, helper, icon: Icon, tone = 'navy' }: StatCardProps) {
  return (
    <div className="rounded-xl border border-slate-200/90 bg-white p-5 transition-colors hover:border-slate-300">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[13px] font-medium text-slate-600">{label}</p>
        <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${TONE_MAP[tone]}`}>
          <Icon className="h-4.5 w-4.5" />
        </div>
      </div>
      <div className="mt-3 font-display text-3xl font-bold tracking-tight text-[#0B2545] tabular-nums">
        {value}
      </div>
      <p className="mt-1.5 text-xs text-slate-500">{helper}</p>
    </div>
  );
}
