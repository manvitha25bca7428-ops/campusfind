import { Compass, Lock, PhoneCall, RotateCcw, ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { EMERGENCY_CONTACTS } from '../../data/constants';

export function Footer() {
  const { navigate, resetDemoData } = useApp();

  const handleReset = () => {
    const confirmed = window.confirm(
      'Reset all CampusFind demo data in this browser back to the original sample listings?'
    );
    if (confirmed) resetDemoData();
  };

  return (
    <footer className="no-print mt-20 border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="flex items-center gap-2.5 text-left"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-blue-600 text-white shadow-sm">
                <Compass className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
                Campus<span className="text-indigo-600 dark:text-indigo-400">Find</span>
              </span>
            </button>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              A privacy-first lost and found platform helping students, faculty, and campus staff reunite lost belongings safely.
            </p>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 dark:border-emerald-900/70 dark:bg-emerald-950/50 dark:text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Public Desk Handoffs Encouraged
            </div>
          </div>

          {/* Explore */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <button type="button" onClick={() => navigate('/browse')} className="hover:text-indigo-600 dark:hover:text-indigo-400">
                  Browse All Listings
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/browse?view=map')} className="hover:text-indigo-600 dark:hover:text-indigo-400">
                  Campus Zone Map
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/browse?type=lost')} className="hover:text-indigo-600 dark:hover:text-indigo-400">
                  Lost Items
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/browse?type=found')} className="hover:text-indigo-600 dark:hover:text-indigo-400">
                  Found Items
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/create?type=lost')} className="hover:text-indigo-600 dark:hover:text-indigo-400">
                  Report a Lost Item
                </button>
              </li>
            </ul>
          </div>

          {/* Trust & Safety */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              Trust &amp; Safety
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <button type="button" onClick={() => navigate('/safety')} className="hover:text-indigo-600 dark:hover:text-indigo-400">
                  Safe Return Guidelines
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/privacy')} className="hover:text-indigo-600 dark:hover:text-indigo-400">
                  Privacy &amp; Data Protection
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/contact')} className="hover:text-indigo-600 dark:hover:text-indigo-400">
                  Campus Desk Help &amp; Hours
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/admin')} className="hover:text-indigo-600 dark:hover:text-indigo-400">
                  Moderation Panel
                </button>
              </li>
            </ul>
          </div>

          {/* Emergency Security Contacts (Placeholder) */}
          <div>
            <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              <PhoneCall className="h-3.5 w-3.5 text-rose-500" aria-hidden="true" />
              Emergency &amp; Security (Demo)
            </h3>
            <div className="mt-4 space-y-2.5 text-xs text-slate-600 dark:text-slate-400">
              {EMERGENCY_CONTACTS.map((c) => (
                <div key={c.label}>
                  <p className="font-semibold text-slate-800 dark:text-slate-200">{c.label}</p>
                  <p>{c.detail}</p>
                </div>
              ))}
              <p className="flex items-start gap-1.5 pt-1 text-[11px] text-slate-500 dark:text-slate-500">
                <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Local demo only — placeholder numbers, no live servers connected.
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset Demo Data
              </button>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-100 pt-6 text-xs text-slate-500 sm:flex-row dark:border-slate-800 dark:text-slate-500">
          <p>© {new Date().getFullYear()} CampusFind (Demo Campus Platform).</p>
          <p>Never post personal emails, phone numbers, exact room numbers, or student IDs publicly.</p>
        </div>
      </div>
    </footer>
  );
}
