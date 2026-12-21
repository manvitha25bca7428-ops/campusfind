import React, { useState } from 'react';
import { Flag } from 'lucide-react';
import { Listing, ReportReason } from '../../types';
import { REPORT_REASONS } from '../../data/constants';
import { useApp } from '../../context/AppContext';
import { Modal } from '../ui/Modal';

interface ReportModalProps {
  open: boolean;
  onClose: () => void;
  listing: Listing;
}

export function ReportModal({ open, onClose, listing }: ReportModalProps) {
  const { submitReport } = useApp();
  const [reason, setReason] = useState<ReportReason>('scam');
  const [details, setDetails] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (details.trim().length < 10) {
      setError('Please explain briefly why you are flagging this listing (at least 10 characters).');
      return;
    }
    const created = submitReport(listing.id, reason, details);
    if (created) {
      setDetails('');
      setReason('scam');
      setError(null);
      onClose();
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Report Listing"
      subtitle="Help campus moderators keep listings accurate and safe."
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          Reporting: <strong className="text-slate-900 dark:text-white">{listing.title}</strong>
        </div>

        <fieldset className="space-y-2">
          <legend className="text-sm font-semibold text-slate-900 dark:text-white">
            Select a reason
          </legend>
          {REPORT_REASONS.map((item) => (
            <label
              key={item.id}
              className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${
                reason === item.id
                  ? 'border-rose-400 bg-rose-50/60 dark:border-rose-700 dark:bg-rose-950/30'
                  : 'border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800'
              }`}
            >
              <input
                type="radio"
                name="report-reason"
                value={item.id}
                checked={reason === item.id}
                onChange={() => setReason(item.id)}
                className="mt-1 text-rose-600 focus:ring-rose-500"
              />
              <span>
                <span className="block text-sm font-semibold text-slate-900 dark:text-white">{item.label}</span>
                <span className="block text-xs text-slate-500 dark:text-slate-400">{item.description}</span>
              </span>
            </label>
          ))}
        </fieldset>

        <div>
          <label htmlFor="report-details" className="block text-sm font-semibold text-slate-900 dark:text-white">
            Additional details <span className="text-rose-600">*</span>
          </label>
          <textarea
            id="report-details"
            rows={3}
            value={details}
            onChange={(e) => {
              setDetails(e.target.value);
              if (error) setError(null);
            }}
            placeholder="Describe what seems suspicious, duplicated, or unsafe..."
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
          {error && <p className="mt-1 text-xs font-medium text-rose-600">{error}</p>}
        </div>

        <div className="flex justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-rose-700"
          >
            <Flag className="h-4 w-4" aria-hidden="true" />
            Submit Report
          </button>
        </div>
      </form>
    </Modal>
  );
}
