import React from 'react';
import { CheckCircle2, Clock, CircleDot, XCircle } from 'lucide-react';
import { ClaimStatus, ListingStatus, ListingType, ReportStatus } from '../../types';

export function TypeBadge({ type, size = 'sm' }: { type: ListingType; size?: 'sm' | 'md' }) {
  const isLost = type === 'lost';
  const sizing = size === 'md' ? 'px-3 py-1 text-xs' : 'px-2.5 py-0.5 text-[11px]';
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-semibold uppercase tracking-wide shadow-sm ${sizing} ${
        isLost ? 'bg-lost-600 text-white' : 'bg-found-600 text-white'
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-white/90" aria-hidden="true" />
      {isLost ? 'Lost' : 'Found'}
    </span>
  );
}

export function StatusBadge({ status, size = 'sm' }: { status: ListingStatus; size?: 'sm' | 'md' }) {
  const sizing = size === 'md' ? 'px-3 py-1 text-xs' : 'px-2.5 py-0.5 text-xs';
  const styles: Record<ListingStatus, { cls: string; icon: React.ReactNode }> = {
    Open: {
      cls: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800/70',
      icon: <CircleDot className="h-3.5 w-3.5" aria-hidden="true" />,
    },
    'Claim Pending': {
      cls: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800/70',
      icon: <Clock className="h-3.5 w-3.5" aria-hidden="true" />,
    },
    Returned: {
      cls: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/70',
      icon: <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />,
    },
    Closed: {
      cls: 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
      icon: <XCircle className="h-3.5 w-3.5" aria-hidden="true" />,
    },
  };

  const config = styles[status];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border font-medium ${sizing} ${config.cls}`}>
      {config.icon}
      {status}
    </span>
  );
}

export function ClaimStatusBadge({ status }: { status: ClaimStatus }) {
  const map: Record<ClaimStatus, string> = {
    Pending: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/70',
    Accepted: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/70',
    Declined: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/70',
    Withdrawn: 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
  };
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${map[status]}`}>
      {status}
    </span>
  );
}

export function ReportStatusBadge({ status }: { status: ReportStatus }) {
  const map: Record<ReportStatus, string> = {
    Open: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/70',
    Dismissed: 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
    'Listing Closed': 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/70',
    'Listing Removed': 'bg-red-100 text-red-800 border-red-200 dark:bg-red-950/70 dark:text-red-300 dark:border-red-800/70',
    Restored: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/70',
  };
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${map[status]}`}>
      {status}
    </span>
  );
}
