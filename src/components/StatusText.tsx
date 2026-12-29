import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  BookOpen,
  CheckCircle2,
  Clock,
  Droplets,
  HelpCircle,
  Loader2,
  Monitor,
  Zap,
} from 'lucide-react';
import type { ComplaintCategory, ComplaintPriority, ComplaintStatus } from '../types.ts';

export function StatusText({ status }: { status: ComplaintStatus }) {
  if (status === 'Resolved') {
    return (
      <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-emerald-700 whitespace-nowrap">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
        <span>Resolved</span>
      </span>
    );
  }
  if (status === 'In Progress') {
    return (
      <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-blue-700 whitespace-nowrap">
        <Loader2 className="h-3.5 w-3.5 shrink-0" />
        <span>In Progress</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-amber-700 whitespace-nowrap">
      <Clock className="h-3.5 w-3.5 shrink-0" />
      <span>Pending</span>
    </span>
  );
}

export function PriorityText({ priority }: { priority: ComplaintPriority }) {
  if (priority === 'High') {
    return (
      <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-rose-700 whitespace-nowrap">
        <ArrowUp className="h-3.5 w-3.5 shrink-0" />
        <span>High</span>
      </span>
    );
  }
  if (priority === 'Medium') {
    return (
      <span className="inline-flex items-center gap-1 text-[13px] font-medium text-amber-700 whitespace-nowrap">
        <ArrowRight className="h-3.5 w-3.5 shrink-0" />
        <span>Medium</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-[13px] font-medium text-slate-600 whitespace-nowrap">
      <ArrowDown className="h-3.5 w-3.5 shrink-0" />
      <span>Low</span>
    </span>
  );
}

export function CategoryText({ category }: { category: ComplaintCategory }) {
  const Icon =
    category === 'IT'
      ? Monitor
      : category === 'Electricity'
        ? Zap
        : category === 'Water'
          ? Droplets
          : category === 'Classroom'
            ? BookOpen
            : HelpCircle;

  return (
    <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-700 whitespace-nowrap">
      <Icon className="h-3.5 w-3.5 text-slate-400 shrink-0" />
      <span>{category}</span>
    </span>
  );
}

export function ErrorBanner({
  message,
  onDismiss,
}: {
  message: string;
  onDismiss?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex items-start justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
    >
      <div className="flex items-start gap-2.5 min-w-0">
        <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
        <p className="leading-snug">{message}</p>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="text-xs font-semibold text-rose-700 hover:text-rose-900 whitespace-nowrap shrink-0 cursor-pointer"
        >
          Dismiss
        </button>
      )}
    </div>
  );
}
