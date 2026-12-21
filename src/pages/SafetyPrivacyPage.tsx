import { Clock, EyeOff, Lock, MapPin, PhoneCall, ShieldCheck, Users } from 'lucide-react';
import { CAMPUS_ZONES, EMERGENCY_CONTACTS } from '../data/constants';
import { useApp } from '../context/AppContext';

export function SafetyPrivacyPage({ section = 'safety' }: { section?: 'safety' | 'privacy' | 'contact' }) {
  const { navigate } = useApp();

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="rounded-3xl bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 p-8 text-white shadow-card sm:p-10">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-300">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          Campus Trust &amp; Safety
        </span>
        <h1 className="mt-4 font-display text-3xl font-extrabold sm:text-4xl">
          Safe Returns &amp; Privacy Guidelines
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-indigo-100/90 sm:text-base">
          CampusFind is designed to protect student and staff privacy from the moment an item is posted through final 4-digit code pickup at a staffed campus location.
        </p>

        <div className="mt-6 flex flex-wrap gap-2">
          {[
            { label: 'Safety Checklist', path: '/safety', active: section === 'safety' },
            { label: 'Privacy Notes', path: '/privacy', active: section === 'privacy' },
            { label: 'Campus Desks & Emergency', path: '/contact', active: section === 'contact' },
          ].map((item) => (
            <button
              key={item.path}
              type="button"
              onClick={() => navigate(item.path)}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                item.active
                  ? 'bg-white text-slate-950'
                  : 'bg-white/10 text-indigo-100 hover:bg-white/20'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Safety Rules */}
      <section className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
        {[
          {
            icon: <MapPin className="h-5 w-5" aria-hidden="true" />,
            title: 'Meet at Staffed Public Desks',
            body: 'Always arrange handoffs at Campus Security, Main Library Reception, or the Student Union Info Desk—never in dorm rooms or parking lots.',
          },
          {
            icon: <Clock className="h-5 w-5" aria-hidden="true" />,
            title: 'Choose Daytime Hours',
            body: 'Meet during normal desk hours in well-lit, populated areas. Confirm the 4-digit Return Verification Code together in person.',
          },
          {
            icon: <Users className="h-5 w-5" aria-hidden="true" />,
            title: 'Watch for Scam Signals',
            body: 'Never pay upfront "finder fees," share gift cards, or move verification off-campus. Report suspicious posts immediately.',
          },
        ].map((card) => (
          <div key={card.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
              {card.icon}
            </div>
            <h2 className="mt-4 font-display text-base font-bold text-slate-900 dark:text-white">
              {card.title}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {card.body}
            </p>
          </div>
        ))}
      </section>

      {/* Privacy Section */}
      <section className="mt-10 rounded-3xl border border-slate-200 bg-white p-6 shadow-soft sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-xl font-extrabold text-slate-900 dark:text-white">
              How CampusFind Protects Your Privacy
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Demo environment transparency notes</p>
          </div>
        </div>

        <ul className="mt-5 grid grid-cols-1 gap-4 text-sm text-slate-700 sm:grid-cols-2 dark:text-slate-300">
          <li className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-4 dark:bg-slate-800/50">
            <EyeOff className="mt-0.5 h-4.5 w-4.5 shrink-0 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
            <span>
              <strong>No public contact info:</strong> Emails, phone numbers, student IDs, and exact room numbers are never rendered on listing pages.
            </span>
          </li>
          <li className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-4 dark:bg-slate-800/50">
            <Lock className="mt-0.5 h-4.5 w-4.5 shrink-0 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
            <span>
              <strong>Private claims &amp; 4-digit code:</strong> Verification answers and the handover code are visible strictly to the owner and claimant.
            </span>
          </li>
          <li className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-4 dark:bg-slate-800/50">
            <ShieldCheck className="mt-0.5 h-4.5 w-4.5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            <span>
              <strong>Live privacy warnings:</strong> The listing form scans public text and alerts you if an email, phone, or room number is detected.
            </span>
          </li>
          <li className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-4 dark:bg-slate-800/50">
            <Clock className="mt-0.5 h-4.5 w-4.5 shrink-0 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
            <span>
              <strong>Local demo storage:</strong> This build stores all state in your browser&apos;s <code className="rounded bg-white px-1 dark:bg-slate-900">localStorage</code> with no external servers.
            </span>
          </li>
        </ul>
      </section>

      {/* Emergency Contacts Placeholder */}
      <section className="mt-10 rounded-3xl border border-rose-200 bg-rose-50/60 p-6 shadow-soft sm:p-8 dark:border-rose-900/60 dark:bg-rose-950/25">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-600 text-white">
            <PhoneCall className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-xl font-extrabold text-slate-900 dark:text-white">
              Emergency Security Contacts (Placeholder)
            </h2>
            <p className="text-xs text-rose-800 dark:text-rose-300">
              Replace with your university&apos;s verified dispatch lines before deploying.
            </p>
          </div>
        </div>
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {EMERGENCY_CONTACTS.map((c) => (
            <div key={c.label} className="rounded-xl border border-rose-200/80 bg-white p-4 dark:border-rose-900/50 dark:bg-slate-900">
              <p className="text-xs font-bold text-slate-900 dark:text-white">{c.label}</p>
              <p className="mt-1 text-sm font-semibold text-rose-700 dark:text-rose-400">{c.detail}</p>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">{c.note}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Safe Campus Desks Directory */}
      <section className="mt-10 rounded-3xl border border-slate-200 bg-white p-6 shadow-soft sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="font-display text-xl font-extrabold text-slate-900 dark:text-white">
          Recommended Campus Return Desks (Demo Directory)
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Use these public, staffed locations for safe daytime handoffs and lost-and-found drop-offs.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {CAMPUS_ZONES.map((zone) => (
            <div key={zone.id} className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/40">
              <p className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                {zone.label}
              </p>
              <p className="mt-1 font-semibold text-slate-900 dark:text-white">{zone.nearestSafeDesk}</p>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{zone.deskHours}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
