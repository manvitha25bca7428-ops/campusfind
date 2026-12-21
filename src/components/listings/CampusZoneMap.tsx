import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, ShieldCheck } from 'lucide-react';
import { CampusZoneId, Listing } from '../../types';
import { CAMPUS_ZONES } from '../../data/constants';
import { useApp } from '../../context/AppContext';
import { StatusBadge, TypeBadge } from '../ui/StatusBadge';
import { formatRelativeDate } from '../../utils/date';

interface CampusZoneMapProps {
  listings: Listing[];
}

export function CampusZoneMap({ listings }: CampusZoneMapProps) {
  const { navigate } = useApp();
  const [selectedZone, setSelectedZone] = useState<CampusZoneId>('library');

  const zoneCounts = useMemo(() => {
    const counts: Record<
      CampusZoneId,
      { lost: number; found: number; total: number; items: Listing[] }
    > = {} as Record<CampusZoneId, { lost: number; found: number; total: number; items: Listing[] }>;

    for (const z of CAMPUS_ZONES) {
      const items = listings.filter((l) => l.locationZone === z.id);
      counts[z.id] = {
        lost: items.filter((i) => i.type === 'lost').length,
        found: items.filter((i) => i.type === 'found').length,
        total: items.length,
        items,
      };
    }
    return counts;
  }, [listings]);

  const activeZone = CAMPUS_ZONES.find((z) => z.id === selectedZone) || CAMPUS_ZONES[0];
  const activeData = zoneCounts[activeZone.id];

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Interactive Stylized Campus Map */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-200/90 bg-gradient-to-br from-blue-50/90 via-slate-50 to-emerald-50/70 p-4 shadow-card sm:p-5 lg:col-span-8 dark:border-slate-700/80 dark:from-slate-900 dark:via-slate-900/95 dark:to-indigo-950/60">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Approximate Campus Zone Map
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Pin clusters show approximate zones only—never exact room numbers.
            </p>
          </div>
          <div className="flex items-center gap-3 text-[11px] font-semibold">
            <span className="inline-flex items-center gap-1.5 text-lost-700 dark:text-lost-400">
              <span className="h-2.5 w-2.5 rounded-full bg-lost-500" />
              Lost
            </span>
            <span className="inline-flex items-center gap-1.5 text-found-700 dark:text-found-400">
              <span className="h-2.5 w-2.5 rounded-full bg-found-500" />
              Found
            </span>
            <span className="inline-flex items-center gap-1.5 text-indigo-700 dark:text-indigo-300">
              <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
              Mixed
            </span>
          </div>
        </div>

        {/* Map Canvas */}
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-white/80 dark:border-slate-700/70 dark:bg-slate-950/70">
          {/* Stylized Roads, Greenspace & Buildings */}
          <svg
            viewBox="0 0 800 500"
            className="h-full w-full"
            aria-hidden="true"
          >
            {/* Lawn / Quad */}
            <rect x="0" y="0" width="800" height="500" fill="transparent" />
            <ellipse cx="400" cy="250" rx="185" ry="125" className="fill-emerald-100/70 dark:fill-emerald-950/40" />
            <circle cx="160" cy="180" r="85" className="fill-emerald-100/45 dark:fill-emerald-950/30" />
            <circle cx="620" cy="360" r="95" className="fill-blue-100/45 dark:fill-indigo-950/30" />

            {/* Walkways */}
            <path d="M0 250 H800" className="stroke-slate-200 dark:stroke-slate-800" strokeWidth="14" />
            <path d="M400 0 V500" className="stroke-slate-200 dark:stroke-slate-800" strokeWidth="14" />
            <path d="M160 110 L400 250 L620 200" className="stroke-slate-200/80 dark:stroke-slate-800/80" strokeWidth="6" fill="none" />
            <path d="M180 390 L400 250 L620 350" className="stroke-slate-200/80 dark:stroke-slate-800/80" strokeWidth="6" fill="none" />

            {/* Building Footprints */}
            <g className="fill-slate-100 stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-700" strokeWidth="2">
              <rect x="330" y="170" width="110" height="75" rx="12" /> {/* Library */}
              <rect x="315" y="60" width="110" height="56" rx="12" /> {/* Cafeteria */}
              <rect x="360" y="295" width="115" height="65" rx="12" /> {/* Student Union */}
              <rect x="565" y="150" width="120" height="88" rx="12" /> {/* Academic Blocks */}
              <rect x="105" y="135" width="110" height="78" rx="12" /> {/* Sports Complex */}
              <rect x="570" y="315" width="115" height="72" rx="12" /> {/* Arts */}
              <rect x="115" y="275" width="115" height="62" rx="12" /> {/* Hostels */}
              <rect x="120" y="375" width="110" height="44" rx="10" /> {/* Transit */}
            </g>

            {/* Zone subtle ground labels */}
            <g className="fill-slate-400 dark:fill-slate-500 text-[11px] font-semibold" textAnchor="middle">
              <text x="385" y="160">CENTRAL QUAD</text>
              <text x="625" y="138">ACADEMIC WING</text>
              <text x="160" y="122">WEST CAMPUS</text>
            </g>
          </svg>

          {/* Interactive Pin Clusters */}
          {CAMPUS_ZONES.map((zone) => {
            const counts = zoneCounts[zone.id];
            const isSelected = zone.id === selectedZone;
            const pinColor =
              counts.total === 0
                ? 'bg-slate-400/80 dark:bg-slate-600'
                : counts.lost > 0 && counts.found > 0
                  ? 'bg-indigo-600'
                  : counts.lost > 0
                    ? 'bg-lost-600'
                    : 'bg-found-600';

            return (
              <motion.button
                key={zone.id}
                type="button"
                onClick={() => setSelectedZone(zone.id)}
                style={{ left: `${zone.mapX}%`, top: `${zone.mapY}%` }}
                whileHover={{ scale: 1.12 }}
                whileTap={{ scale: 0.96 }}
                aria-label={`${zone.label}: ${counts.total} listings`}
                aria-pressed={isSelected}
                className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full transition focus:outline-none ${
                  isSelected ? 'z-20' : 'z-10'
                }`}
              >
                {isSelected && (
                  <span
                    aria-hidden="true"
                    className={`absolute -inset-2.5 rounded-full opacity-30 animate-ping ${pinColor}`}
                  />
                )}
                <span
                  className={`relative flex items-center gap-1.5 rounded-full border-2 border-white px-2.5 py-1 text-xs font-bold text-white shadow-lg dark:border-slate-900 ${pinColor} ${
                    isSelected ? 'ring-4 ring-indigo-500/30' : ''
                  }`}
                >
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">{zone.shortLabel}</span>
                  <span className="rounded-full bg-white/25 px-1.5 text-[10px]">
                    {counts.total}
                  </span>
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Selected Zone Panel */}
      <div className="flex flex-col rounded-3xl border border-slate-200/90 bg-white p-5 shadow-card lg:col-span-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-100 pb-4 dark:border-slate-800">
          <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
            {activeZone.mapGroup}
          </span>
          <h3 className="mt-2 font-display text-lg font-extrabold text-slate-900 dark:text-white">
            {activeZone.label}
          </h3>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-400">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Safe desk: {activeZone.nearestSafeDesk}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
            {activeZone.deskHours}
          </p>
        </div>

        <div className="mt-4 flex-1 space-y-2.5 overflow-y-auto pr-1" style={{ maxHeight: '320px' }}>
          {activeData.items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 px-4 py-8 text-center text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">
              No listings matching your filters in this zone right now.
            </div>
          ) : (
            activeData.items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(`/listing/${item.id}`)}
                className="flex w-full items-start gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-2.5 text-left transition hover:border-indigo-300 hover:bg-white hover:shadow-sm dark:border-slate-800 dark:bg-slate-800/40 dark:hover:border-indigo-700 dark:hover:bg-slate-800"
              >
                {item.images[0] && (
                  <img
                    src={item.images[0].url}
                    alt={item.images[0].alt}
                    className="h-14 w-16 shrink-0 rounded-xl object-cover"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <TypeBadge type={item.type} />
                    <StatusBadge status={item.status} />
                  </div>
                  <p className="mt-1 truncate text-xs font-bold text-slate-900 dark:text-slate-100">
                    {item.title}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {formatRelativeDate(item.eventDate)}
                  </p>
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
