import { Bookmark, Calendar, Flag, Gift, MapPin, ShieldCheck } from 'lucide-react';
import { Listing } from '../../types';
import { CAMPUS_ZONE_MAP, CATEGORY_MAP } from '../../data/constants';
import { formatRelativeDate } from '../../utils/date';
import { useApp } from '../../context/AppContext';
import { StatusBadge, TypeBadge } from '../ui/StatusBadge';
import { TiltCard } from '../ui/TiltCard';
import { CategoryIcon } from '../ui/CategoryIcon';

interface ListingCardProps {
  listing: Listing;
}

export function ListingCard({ listing }: ListingCardProps) {
  const { navigate, isBookmarked, toggleBookmark } = useApp();
  const category = CATEGORY_MAP[listing.category];
  const zone = CAMPUS_ZONE_MAP[listing.locationZone];
  const saved = isBookmarked(listing.id);
  const cover = listing.images[0];

  return (
    <TiltCard maxTilt={4.5} className="h-full rounded-2xl">
      <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:border-indigo-200/90 hover:shadow-card dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-800/80">
        {/* Image Frame */}
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => navigate(`/listing/${listing.id}`)}
            className="block h-full w-full text-left"
            aria-label={`View details for ${listing.title}`}
          >
            {cover ? (
              <img
                src={cover.url}
                alt={cover.alt}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-100 to-indigo-50 text-slate-400 dark:from-slate-800 dark:to-indigo-950/50">
                <CategoryIcon category={listing.category} className="h-12 w-12" />
              </div>
            )}
          </button>

          {/* Top Left Type Pill */}
          <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-2">
            <TypeBadge type={listing.type} />
          </div>

          {/* Top Right Bookmark */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleBookmark(listing.id);
            }}
            aria-label={saved ? `Remove ${listing.title} from saved` : `Watch ${listing.title}`}
            aria-pressed={saved}
            className={`absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-sm transition ${
              saved
                ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm'
                : 'border-white/70 bg-white/85 text-slate-600 hover:bg-white hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-300 dark:hover:text-indigo-300'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
          </button>

          {/* Bottom Pills */}
          <div className="pointer-events-none absolute bottom-2.5 left-3 flex flex-wrap items-center gap-1.5">
            {listing.flaggedCount > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-rose-600/90 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-sm">
                <Flag className="h-3 w-3" aria-hidden="true" />
                Under Review
              </span>
            )}
            {listing.rewardNote && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/95 px-2.5 py-0.5 text-[10px] font-bold text-white shadow-sm backdrop-blur-sm">
                <Gift className="h-3 w-3" aria-hidden="true" />
                Appreciation Note
              </span>
            )}
          </div>
        </div>

        {/* Body */}
        <div className="flex flex-1 flex-col p-4">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${category.bg} ${category.color} ${category.border}`}
            >
              <CategoryIcon category={listing.category} className="h-3 w-3" />
              {category.shortLabel}
            </span>
            <StatusBadge status={listing.status} />
          </div>

          <button type="button" onClick={() => navigate(`/listing/${listing.id}`)} className="text-left">
            <h3 className="line-clamp-2 font-display text-base font-bold leading-snug text-slate-900 transition-colors group-hover:text-indigo-700 dark:text-white dark:group-hover:text-indigo-300">
              {listing.title}
            </h3>
          </button>

          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            {listing.description}
          </p>

          <div className="mt-auto space-y-2 pt-4">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
              <span className="truncate">{zone.label}</span>
            </div>

            <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                {formatRelativeDate(listing.eventDate)}
              </span>

              <span className="inline-flex items-center gap-1 font-medium text-slate-700 dark:text-slate-300">
                {listing.ownerVerified && (
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-label="Verified campus member" />
                )}
                {listing.ownerDisplayName}
              </span>
            </div>
          </div>
        </div>
      </article>
    </TiltCard>
  );
}
