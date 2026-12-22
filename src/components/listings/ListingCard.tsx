import { Bookmark, MapPin } from 'lucide-react';
import { Listing } from '../../types';
import { CAMPUS_ZONE_MAP } from '../../data/constants';
import { formatRelativeDate } from '../../utils/date';
import { useApp } from '../../context/AppContext';
import { TypeBadge } from '../ui/StatusBadge';
import { TiltCard } from '../ui/TiltCard';
import { CategoryIcon } from '../ui/CategoryIcon';

interface ListingCardProps {
  listing: Listing;
}

/**
 * Calm, scannable Airbnb/Notion-inspired listing card.
 * Keeps visual noise low: clean photo, single Lost/Found pill, bookmark heart,
 * readable title, zone + date line, and subtle status dot.
 */
export function ListingCard({ listing }: ListingCardProps) {
  const { navigate, isBookmarked, toggleBookmark } = useApp();
  const zone = CAMPUS_ZONE_MAP[listing.locationZone];
  const saved = isBookmarked(listing.id);
  const cover = listing.images[0];

  const statusDotColor =
    listing.status === 'Returned'
      ? 'bg-emerald-500'
      : listing.status === 'Claim Pending'
        ? 'bg-amber-500'
        : listing.status === 'Closed'
          ? 'bg-slate-400'
          : 'bg-blue-500';

  return (
    <TiltCard maxTilt={3.5} className="h-full rounded-2xl">
      <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-card dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700">
        {/* Clean Image Frame */}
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

          {/* Only 1 crisp badge on the photo */}
          <div className="pointer-events-none absolute left-3 top-3">
            <TypeBadge type={listing.type} />
          </div>

          {/* Bookmark button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleBookmark(listing.id);
            }}
            aria-label={saved ? `Remove ${listing.title} from saved` : `Watch ${listing.title}`}
            aria-pressed={saved}
            className={`absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-md transition ${
              saved
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-white/85 text-slate-600 hover:bg-white hover:text-indigo-600 dark:bg-slate-900/75 dark:text-slate-200'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Calm, generous card body */}
        <div className="flex flex-1 flex-col p-4 sm:p-5">
          <button type="button" onClick={() => navigate(`/listing/${listing.id}`)} className="text-left">
            <h3 className="line-clamp-2 font-display text-[17px] font-bold leading-snug text-slate-900 transition-colors group-hover:text-indigo-700 dark:text-white dark:group-hover:text-indigo-300">
              {listing.title}
            </h3>
          </button>

          <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-400">
            <MapPin className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
            <span className="truncate">{zone.shortLabel}</span>
            <span className="text-slate-300 dark:text-slate-600">·</span>
            <span className="shrink-0">{formatRelativeDate(listing.eventDate)}</span>
          </p>

          <div className="mt-auto flex items-center justify-between pt-4 text-xs font-medium">
            <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
              <span className={`h-2 w-2 rounded-full ${statusDotColor}`} aria-hidden="true" />
              {listing.status}
            </span>

            <span className="text-indigo-600 transition-transform group-hover:translate-x-0.5 dark:text-indigo-400">
              View item →
            </span>
          </div>
        </div>
      </article>
    </TiltCard>
  );
}
