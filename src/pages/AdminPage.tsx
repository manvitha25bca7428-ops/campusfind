import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Flag,
  Lock,
  RotateCcw,
  ShieldAlert,
  Trash2,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { REPORT_REASONS } from '../data/constants';
import { Report } from '../types';
import { formatRelativeDate } from '../utils/date';
import { ReportStatusBadge, StatusBadge, TypeBadge } from '../components/ui/StatusBadge';
import { EmptyState } from '../components/ui/EmptyState';
import { Modal } from '../components/ui/Modal';

export function AdminPage() {
  const { data, publicListings, currentUser, navigate, resolveReport, restoreListing, quickDemoSignIn } = useApp();
  const [filterStatus, setFilterStatus] = useState<'all' | 'Open' | 'Resolved' | 'Removed'>('Open');
  const [actionModal, setActionModal] = useState<{
    report: Report;
    action: 'Dismissed' | 'Listing Closed' | 'Listing Removed';
  } | null>(null);
  const [moderatorNote, setModeratorNote] = useState('');

  const removedListings = useMemo(
    () => data.listings.filter((l) => l.isRemoved),
    [data.listings]
  );

  const filteredReports = useMemo(() => {
    return data.reports
      .filter((r) => {
        if (filterStatus === 'Open') return r.status === 'Open';
        if (filterStatus === 'Resolved') return r.status !== 'Open';
        return true;
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [data.reports, filterStatus]);

  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="mx-auto max-w-lg px-4 py-16">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-card dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
            <Lock className="h-7 w-7" aria-hidden="true" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-extrabold text-slate-900 dark:text-white">
            Moderator Access Required
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Review flagged posts, remove unsafe listings, and restore posts if cleared. Switch to the demo moderator account to explore it.
          </p>
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={() => quickDemoSignIn('usr_jordan')}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-950 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-700 dark:bg-indigo-600"
            >
              <ShieldAlert className="h-4 w-4" aria-hidden="true" />
              Switch to Jordan L. (Demo Mod)
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              Return Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  const openCount = data.reports.filter((r) => r.status === 'Open').length;
  const resolvedCount = data.reports.filter((r) => r.status !== 'Open').length;

  const confirmAction = () => {
    if (!actionModal) return;
    resolveReport(actionModal.report.id, actionModal.action, moderatorNote);
    setActionModal(null);
    setModeratorNote('');
  };

  const getReasonLabel = (reasonId: Report['reason']) =>
    REPORT_REASONS.find((r) => r.id === reasonId)?.label ?? reasonId;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-bold text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
          <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
          Campus Safety &amp; Moderation Queue
        </span>
        <h1 className="mt-2 font-display text-3xl font-extrabold text-slate-900 dark:text-white">
          Admin Moderation Panel
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Review flagged listings, remove unsafe posts, or restore cleared listings.
        </p>
      </div>

      {/* Metrics */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: 'Open Reports', value: openCount, cls: 'text-rose-700 dark:text-rose-400' },
          { label: 'Resolved Reports', value: resolvedCount, cls: 'text-emerald-700 dark:text-emerald-400' },
          { label: 'Removed (Restorable)', value: removedListings.length, cls: 'text-amber-700 dark:text-amber-400' },
          { label: 'Public Active Listings', value: publicListings.length, cls: 'text-indigo-700 dark:text-indigo-400' },
        ].map((m) => (
          <div key={m.label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-soft dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{m.label}</p>
            <p className={`mt-1 font-display text-2xl font-extrabold ${m.cls}`}>{m.value}</p>
          </div>
        ))}
      </div>

      {/* Filter Pills */}
      <div className="mt-8 flex flex-wrap items-center gap-2">
        {(
          [
            { id: 'Open', label: `Open Queue (${openCount})` },
            { id: 'Resolved', label: `Resolved (${resolvedCount})` },
            { id: 'Removed', label: `Removed Posts (${removedListings.length})` },
            { id: 'all', label: `All Reports (${data.reports.length})` },
          ] as const
        ).map((pill) => (
          <button
            key={pill.id}
            type="button"
            onClick={() => setFilterStatus(pill.id)}
            className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
              filterStatus === pill.id
                ? 'border-slate-950 bg-slate-950 text-white dark:border-indigo-600 dark:bg-indigo-600'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            {pill.label}
          </button>
        ))}
      </div>

      {/* Removed / Restorable Posts View */}
      {filterStatus === 'Removed' ? (
        <div className="mt-5 space-y-4">
          {removedListings.length === 0 ? (
            <EmptyState
              icon={<CheckCircle2 className="h-7 w-7 text-emerald-600" />}
              title="No removed posts"
              description="Any listing you remove from the moderation queue will appear here so you can restore it anytime."
            />
          ) : (
            removedListings.map((listing) => (
              <div
                key={listing.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-amber-200 bg-white p-5 shadow-soft sm:flex-row sm:items-center dark:border-amber-900/60 dark:bg-slate-900"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <ReportStatusBadge status="Listing Removed" />
                    <TypeBadge type={listing.type} />
                  </div>
                  <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    {listing.title}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Reason: {listing.removedReason || 'Removed by moderator'} ·{' '}
                    {listing.removedAt ? formatRelativeDate(listing.removedAt) : 'Recently'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => restoreListing(listing.id)}
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  Restore Post
                </button>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          {filteredReports.length === 0 ? (
            <EmptyState
              icon={<CheckCircle2 className="h-7 w-7 text-emerald-600" />}
              title="Moderation queue is clear"
              description="No reports match this view right now. CampusFind looks safe and healthy!"
              actionLabel="Show All Reports"
              onAction={() => setFilterStatus('all')}
            />
          ) : (
            filteredReports.map((report) => {
              const listing = data.listings.find((l) => l.id === report.listingId);
              return (
                <div
                  key={report.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <ReportStatusBadge status={report.status} />
                        <TypeBadge type={report.listingTypeSnapshot} />
                        {listing && !listing.isRemoved && <StatusBadge status={listing.status} />}
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
                          <Flag className="h-3 w-3" aria-hidden="true" />
                          {getReasonLabel(report.reason)}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                          {report.listingTitleSnapshot}
                        </h2>
                        {listing ? (
                          <button
                            type="button"
                            onClick={() => navigate(`/listing/${listing.id}`)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                          >
                            Inspect listing
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </button>
                        ) : (
                          <span className="text-xs italic text-slate-400">(Permanently deleted)</span>
                        )}
                      </div>

                      <p className="max-w-3xl text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                        {report.details}
                      </p>

                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Reported by <strong className="text-slate-700 dark:text-slate-200">{report.reporterDisplayName}</strong> ·{' '}
                        {formatRelativeDate(report.createdAt)}
                        {report.resolvedBy && (
                          <>
                            {' '}
                            · Resolved by <strong className="text-slate-700 dark:text-slate-200">{report.resolvedBy}</strong>
                          </>
                        )}
                      </p>

                      {report.moderatorNote && (
                        <div className="mt-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          <strong>Moderator note:</strong> {report.moderatorNote}
                        </div>
                      )}
                    </div>

                    <div className="flex shrink-0 flex-wrap gap-2">
                      {report.status === 'Open' && (
                        <>
                          <button
                            type="button"
                            onClick={() => setActionModal({ report, action: 'Dismissed' })}
                            className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                          >
                            <XCircle className="h-4 w-4" aria-hidden="true" />
                            Dismiss
                          </button>
                          {listing && !listing.isRemoved && listing.status !== 'Closed' && (
                            <button
                              type="button"
                              onClick={() => setActionModal({ report, action: 'Listing Closed' })}
                              className="inline-flex items-center gap-1 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                            >
                              Close Listing
                            </button>
                          )}
                          {listing && !listing.isRemoved && (
                            <button
                              type="button"
                              onClick={() => setActionModal({ report, action: 'Listing Removed' })}
                              className="inline-flex items-center gap-1 rounded-xl bg-rose-600 px-3 py-2 text-xs font-bold text-white shadow-sm hover:bg-rose-700"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                              Remove Post
                            </button>
                          )}
                        </>
                      )}

                      {listing?.isRemoved && (
                        <button
                          type="button"
                          onClick={() => restoreListing(listing.id)}
                          className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-700"
                        >
                          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                          Restore
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Confirm Moderation Action Modal */}
      <Modal
        open={Boolean(actionModal)}
        onClose={() => {
          setActionModal(null);
          setModeratorNote('');
        }}
        title={`Confirm action: ${actionModal?.action}`}
        subtitle={actionModal?.report.listingTitleSnapshot}
        maxWidth="md"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {actionModal?.action === 'Listing Removed'
              ? 'This hides the listing from public view. You can restore it anytime from the Removed Posts tab.'
              : actionModal?.action === 'Listing Closed'
                ? 'This closes the listing publicly so no new claims can be submitted.'
                : 'This marks the report as reviewed with no action taken against the listing.'}
          </p>
          <div>
            <label htmlFor="mod-note" className="block text-sm font-semibold text-slate-900 dark:text-white">
              Moderator log note <span className="text-xs font-normal text-slate-500">(optional)</span>
            </label>
            <textarea
              id="mod-note"
              rows={3}
              value={moderatorNote}
              onChange={(e) => setModeratorNote(e.target.value)}
              placeholder="Document the reason for this moderation decision..."
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
          <div className="flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => {
                setActionModal(null);
                setModeratorNote('');
              }}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={confirmAction}
              className={`rounded-xl px-4 py-2 text-sm font-bold text-white ${
                actionModal?.action === 'Listing Removed'
                  ? 'bg-rose-600 hover:bg-rose-700'
                  : 'bg-slate-950 hover:bg-indigo-700 dark:bg-indigo-600'
              }`}
            >
              Apply Action
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
