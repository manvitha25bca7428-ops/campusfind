import { Sparkles, ArrowRight } from 'lucide-react';
import { Listing } from '../../types';
import { findPotentialMatches } from '../../utils/matching';
import { CAMPUS_ZONE_MAP } from '../../data/constants';
import { useApp } from '../../context/AppContext';
import { TypeBadge } from '../ui/StatusBadge';

export function SmartMatchesStrip({ listing }: { listing: Listing }) {
  const { publicListings, navigate } = useApp();
  const matches = findPotentialMatches(listing, publicListings, 3);

  if (matches.length === 0) return null;

  return (
    <section className="rounded-3xl border border-indigo-200/80 bg-gradient-to-br from-indigo-50/80 via-white to-emerald-50/50 p-6 shadow-soft dark:border-indigo-900/70 dark:from-indigo-950/40 dark:via-slate-900 dark:to-emerald-950/20">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-display text-base font-extrabold text-slate-900 dark:text-white">
              Smart Potential Matches
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Opposite-type {listing.type === 'found' ? 'Lost' : 'Found'} posts with matching category, zone, or keywords.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {matches.map(({ listing: match, label, reasons }) => (
          <button
            key={match.id}
            type="button"
            onClick={() => navigate(`/listing/${match.id}`)}
            className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white text-left shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-card dark:border-slate-700/80 dark:bg-slate-900 dark:hover:border-indigo-600"
          >
            {match.images[0] && (
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                <img
                  src={match.images[0].url}
                  alt={match.images[0].alt}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
                <div className="absolute left-2.5 top-2.5">
                  <TypeBadge type={match.type} />
                </div>
                <span
                  className={`absolute right-2.5 top-2.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold shadow-sm ${
                    label === 'High Match'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-indigo-600 text-white'
                  }`}
                >
                  {label}
                </span>
              </div>
            )}
            <div className="flex flex-1 flex-col p-3.5">
              <p className="line-clamp-1 font-display text-sm font-bold text-slate-900 group-hover:text-indigo-700 dark:text-slate-100 dark:group-hover:text-indigo-300">
                {match.title}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                {CAMPUS_ZONE_MAP[match.locationZone].shortLabel} · {reasons.slice(0, 2).join(' · ')}
              </p>
              <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                Compare listing <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </span>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
