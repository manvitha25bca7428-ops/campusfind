import React, { useState } from 'react';
import { Lock, ShieldCheck } from 'lucide-react';
import { Listing } from '../../types';
import { useApp } from '../../context/AppContext';
import { Modal } from '../ui/Modal';

interface ClaimModalProps {
  open: boolean;
  onClose: () => void;
  listing: Listing;
}

export function ClaimModal({ open, onClose, listing }: ClaimModalProps) {
  const { submitClaim } = useApp();
  const [answer, setAnswer] = useState('');
  const [secondaryAnswer, setSecondaryAnswer] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<{ answer?: string; message?: string }>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: { answer?: string; message?: string } = {};
    if (answer.trim().length < 5) {
      nextErrors.answer = 'Please provide a specific verification answer (at least 5 characters).';
    }
    if (message.trim().length < 10) {
      nextErrors.message = 'Add a brief message for the listing owner (at least 10 characters).';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const created = submitClaim(listing.id, {
      message,
      verificationAnswer: answer,
      secondaryAnswer: listing.secondaryQuestion ? secondaryAnswer : undefined,
    });
    if (created) {
      setAnswer('');
      setSecondaryAnswer('');
      setMessage('');
      setErrors({});
      onClose();
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={listing.type === 'found' ? 'Submit a Private Claim' : 'I Found This Item'}
      subtitle={listing.title}
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="flex items-start gap-2.5 rounded-xl border border-indigo-200 bg-indigo-50/70 p-3.5 text-xs leading-relaxed text-indigo-900 dark:border-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-200">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
          <p>
            <strong>Private verification:</strong> Your answers and message are hidden from the public and visible only to you and{' '}
            <strong>{listing.ownerDisplayName}</strong>.
          </p>
        </div>

        <div>
          <label htmlFor="claim-verification-answer" className="block text-sm font-semibold text-slate-900 dark:text-white">
            Verification Question <span className="text-rose-600">*</span>
          </label>
          <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">{listing.verificationQuestion}</p>
          <textarea
            id="claim-verification-answer"
            rows={3}
            value={answer}
            onChange={(e) => {
              setAnswer(e.target.value);
              if (errors.answer) setErrors((prev) => ({ ...prev, answer: undefined }));
            }}
            placeholder="Describe a unique identifying detail..."
            className={`mt-2 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 dark:bg-slate-950 dark:text-white ${
              errors.answer
                ? 'border-rose-400 focus:ring-rose-200'
                : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-500/20 dark:border-slate-700'
            }`}
          />
          {errors.answer && <p className="mt-1 text-xs font-medium text-rose-600">{errors.answer}</p>}
        </div>

        {listing.secondaryQuestion && (
          <div>
            <label htmlFor="claim-secondary-answer" className="block text-sm font-semibold text-slate-900 dark:text-white">
              Follow-up Question <span className="text-xs font-normal text-slate-500">(optional)</span>
            </label>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">{listing.secondaryQuestion}</p>
            <input
              id="claim-secondary-answer"
              type="text"
              value={secondaryAnswer}
              onChange={(e) => setSecondaryAnswer(e.target.value)}
              placeholder="Your answer..."
              className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
        )}

        <div>
          <label htmlFor="claim-message" className="block text-sm font-semibold text-slate-900 dark:text-white">
            Message to Owner <span className="text-rose-600">*</span>
          </label>
          <textarea
            id="claim-message"
            rows={3}
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
            }}
            placeholder="Mention when you lost/found it and which public campus desk works best for pickup..."
            className={`mt-2 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 dark:bg-slate-950 dark:text-white ${
              errors.message
                ? 'border-rose-400 focus:ring-rose-200'
                : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-500/20 dark:border-slate-700'
            }`}
          />
          {errors.message && <p className="mt-1 text-xs font-medium text-rose-600">{errors.message}</p>}
        </div>

        <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
          <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          If accepted, both of you receive a 4-digit Return Verification Code &amp; Safe Return Checklist.
        </div>

        <div className="flex flex-wrap justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            Send Private Claim
          </button>
        </div>
      </form>
    </Modal>
  );
}
