import { useState } from 'react';
import { CheckCircle2, KeyRound, Lock, MapPin, ShieldCheck } from 'lucide-react';
import { Claim, Listing } from '../../types';
import { SAFE_HANDOFF_DESKS } from '../../data/constants';
import { useApp } from '../../context/AppContext';

interface SafeHandoffChecklistProps {
  claim: Claim;
  listing: Listing;
  isOwner: boolean;
}

/**
 * Revealed strictly to the listing owner and accepted claimant.
 * Guides both parties through a well-lit public desk handoff with a
 * private 4-digit Return Verification Code.
 */
export function SafeHandoffChecklist({ claim, listing, isOwner }: SafeHandoffChecklistProps) {
  const { updateClaimChecklist, updateListingStatus, confirmReturnCode } = useApp();
  const { checklist } = claim;
  const [enteredCode, setEnteredCode] = useState('');
  const [codeError, setCodeError] = useState<string | null>(null);

  const steps = [
    {
      key: 'daytimeConfirmed' as const,
      label: 'Confirm a daytime meetup window during desk hours',
      detail: 'Avoid late-night meetings or isolated parking lots.',
      checked: checklist.daytimeConfirmed,
    },
    {
      key: 'idReady' as const,
      label: 'Bring campus photo ID or secondary proof of ownership',
      detail: 'For devices or wallets, be ready to unlock or confirm details in person.',
      checked: checklist.idReady,
    },
    {
      key: 'itemInspected' as const,
      label: 'Verify the item together at the public counter',
      detail: 'Check condition and confirm all parts before concluding the return.',
      checked: checklist.itemInspected,
    },
    {
      key: 'handoffComplete' as const,
      label: 'Confirm 4-digit Return Verification Code & complete handoff',
      detail: 'Both users confirm the code together to mark the item Returned.',
      checked: Boolean(checklist.handoffComplete || checklist.codeConfirmed),
    },
  ];

  const completedCount = steps.filter((s) => s.checked).length;
  const percent = Math.round((completedCount / steps.length) * 100);

  const handleConfirmCode = (e: React.FormEvent) => {
    e.preventDefault();
    setCodeError(null);
    const res = confirmReturnCode(claim.id, enteredCode);
    if (!res.ok) setCodeError(res.error || 'Invalid code');
    else setEnteredCode('');
  };

  return (
    <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50/90 via-white to-indigo-50/50 p-5 shadow-soft dark:border-emerald-900/70 dark:from-emerald-950/30 dark:via-slate-900 dark:to-indigo-950/30">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h4 className="font-display text-sm font-bold text-slate-900 sm:text-base dark:text-white">
              Safe Return Handoff Checklist
            </h4>
            <p className="mt-0.5 flex items-center gap-1 text-xs text-emerald-800 dark:text-emerald-300">
              <Lock className="h-3 w-3" aria-hidden="true" />
              Private — visible only to you and{' '}
              {isOwner ? claim.claimantDisplayName : listing.ownerDisplayName}
            </p>
          </div>
        </div>
        <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-200">
          {completedCount}/{steps.length} complete ({percent}%)
        </span>
      </div>

      {/* Progress Bar */}
      <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-emerald-100 dark:bg-emerald-950">
        <div
          className="h-full rounded-full bg-emerald-600 transition-all duration-300 dark:bg-emerald-500"
          style={{ width: `${percent}%` }}
        />
      </div>

      {/* 4-Digit Return Verification Code Box */}
      {claim.returnCode && (
        <div className="mt-4 rounded-2xl border border-indigo-200 bg-white/95 p-4 shadow-sm dark:border-indigo-800/80 dark:bg-slate-950/70">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700 dark:bg-indigo-900/60 dark:text-indigo-300">
                <KeyRound className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                  4-Digit Return Verification Code
                </p>
                <div className="mt-1 flex items-center gap-1.5">
                  {claim.returnCode.split('').map((digit, i) => (
                    <span
                      key={i}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-indigo-200 bg-indigo-50 font-display text-lg font-extrabold text-indigo-900 dark:border-indigo-700 dark:bg-indigo-950 dark:text-indigo-200"
                    >
                      {digit}
                    </span>
                  ))}
                </div>
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  Confirm this code together in person at the campus desk when exchanging the item.
                </p>
              </div>
            </div>

            {listing.status !== 'Returned' && !checklist.codeConfirmed && (
              <form onSubmit={handleConfirmCode} className="flex flex-col gap-1.5 sm:items-end">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    value={enteredCode}
                    onChange={(e) => {
                      setEnteredCode(e.target.value.replace(/\D/g, '').slice(0, 4));
                      setCodeError(null);
                    }}
                    placeholder="Enter 4 digits"
                    aria-label="Confirm 4-digit return code"
                    className="w-28 rounded-xl border border-slate-300 bg-white px-3 py-2 text-center font-mono text-sm font-bold tracking-widest text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-indigo-700"
                  >
                    Confirm Code
                  </button>
                </div>
                {codeError && (
                  <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
                    {codeError}
                  </p>
                )}
              </form>
            )}
          </div>
        </div>
      )}

      {/* Public Campus Desk Selector */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`desk-${claim.id}`}
            className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            <MapPin className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            Verified Public Campus Location
          </label>
          <select
            id={`desk-${claim.id}`}
            value={checklist.meetupDesk}
            onChange={(e) => updateClaimChecklist(claim.id, { meetupDesk: e.target.value })}
            className="w-full rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-emerald-800/80 dark:bg-slate-950 dark:text-slate-100"
          >
            {SAFE_HANDOFF_DESKS.map((desk) => (
              <option key={desk} value={desk}>
                {desk}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor={`note-${claim.id}`}
            className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Handoff Time Note (no personal phone/email)
          </label>
          <input
            id={`note-${claim.id}`}
            type="text"
            value={checklist.scheduledNote}
            onChange={(e) => updateClaimChecklist(claim.id, { scheduledNote: e.target.value })}
            placeholder="e.g., Thursday 2:00 PM at front counter"
            className="w-full rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-emerald-800/80 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>
      </div>

      {/* Checklist items */}
      <ul className="mt-4 space-y-2.5">
        {steps.map((step) => (
          <li key={step.key}>
            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-white/80 bg-white/90 p-3 transition hover:border-emerald-200 hover:bg-white dark:border-slate-800 dark:bg-slate-950/60 dark:hover:border-emerald-800">
              <input
                type="checkbox"
                checked={step.checked}
                onChange={(e) =>
                  updateClaimChecklist(claim.id, { [step.key]: e.target.checked })
                }
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
              />
              <span className="text-xs leading-relaxed">
                <span
                  className={`block font-semibold ${
                    step.checked
                      ? 'text-emerald-800 line-through decoration-emerald-400 dark:text-emerald-300'
                      : 'text-slate-900 dark:text-slate-100'
                  }`}
                >
                  {step.label}
                </span>
                <span className="text-slate-500 dark:text-slate-400">{step.detail}</span>
              </span>
            </label>
          </li>
        ))}
      </ul>

      {/* Owner Final Return Action */}
      {isOwner && listing.status !== 'Returned' && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-white p-3 dark:border-emerald-900/70 dark:bg-slate-950/60">
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Finished the handoff? Mark the listing as returned to celebrate and close it cleanly.
          </p>
          <button
            type="button"
            onClick={() => updateListingStatus(listing.id, 'Returned')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700"
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            Mark Item Returned
          </button>
        </div>
      )}

      {listing.status === 'Returned' && (
        <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white">
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          Item verified &amp; safely returned! Thank you for using CampusFind.
        </div>
      )}
    </div>
  );
}
