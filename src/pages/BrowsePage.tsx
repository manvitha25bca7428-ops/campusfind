import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LayoutGrid, MapPin, Plus, Search, SlidersHorizontal, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CAMPUS_ZONES, CATEGORIES, LISTING_STATUSES } from '../data/constants';
import { CategoryId, ListingFilters } from '../types';
import { isWithinDateRange } from '../utils/date';
import { ListingCard } from '../components/listings/ListingCard';
import { CampusZoneMap } from '../components/listings/CampusZoneMap';
import { EmptyState } from '../components/ui/EmptyState';
import { CategoryIcon } from '../components/ui/CategoryIcon';

export function BrowsePage() {
  const { publicListings, route, filters, setFilters, resetFilters, navigate } = useApp();
  const [viewMode, setViewMode] = useState<'grid' | 'map'>(
    route.page === 'browse' && route.initialView === 'map' ? 'map' : 'grid'
  );
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    if (route.page !== 'browse') return;
    if (route.initialView === 'map' || route.initialView === 'grid') {
      setViewMode(route.initialView);
    }
    setFilters((prev) => ({
      ...prev,
      type: route.initialType && route.initialType !== 'all' ? route.initialType : prev.type,
      category:
        route.initialCategory && CATEGORIES.some((c) => c.id === route.initialCategory)
          ? (route.initialCategory as CategoryId)
          : prev.category,
      query: route.initialQuery ?? prev.query,
    }));
  }, [route, setFilters]);

  const activeExtraFilterCount = [
    filters.location !== 'all',
    filters.status !== 'all',
    filters.dateRange !== 'all',
    filters.sort !== 'newest',
  ].filter(Boolean).length;

  const hasAnyFilter =
    filters.query.trim() !== '' ||
    filters.type !== 'all' ||
    filters.category !== 'all' ||
    activeExtraFilterCount > 0;

  const filtered = useMemo(() => {
    const q = filters.query.trim().toLowerCase();
    const list = publicListings.filter((item) => {
      if (filters.type !== 'all' && item.type !== filters.type) return false;
      if (filters.category !== 'all' && item.category !== filters.category) return false;
      if (filters.location !== 'all' && item.locationZone !== filters.location) return false;
      if (filters.status !== 'all' && item.status !== filters.status) return false;
      if (!isWithinDateRange(item.eventDate, filters.dateRange)) return false;
      if (q) {
        const hay = `${item.title} ${item.description} ${item.locationHint}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (filters.sort === 'oldest') {
      return [...list].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    }
    if (filters.sort === 'title') {
      return [...list].sort((a, b) => a.title.localeCompare(b.title));
    }
    return [...list].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [publicListings, filters]);

  const selectClass =
    'w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200';

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {viewMode === 'map' ? 'Campus Zone Map' : 'Browse items'}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {filtered.length} {filtered.length === 1 ? 'item' : 'items'} available across campus
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div
            className="inline-flex rounded-full border border-slate-200 bg-white p-1 shadow-sm dark:border-slate-700 dark:bg-slate-800"
            role="group"
            aria-label="Toggle listing view"
          >
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-pressed={viewMode === 'grid'}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                viewMode === 'grid'
                  ? 'bg-slate-950 text-white shadow-sm dark:bg-indigo-600'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
              Grid
            </button>
            <button
              type="button"
              onClick={() => setViewMode('map')}
              aria-pressed={viewMode === 'map'}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                viewMode === 'map'
                  ? 'bg-slate-950 text-white shadow-sm dark:bg-indigo-600'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
              }`}
            >
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              Map
            </button>
          </div>

          <button
            type="button"
            onClick={() => navigate('/create?type=lost')}
            className="hidden items-center gap-1.5 rounded-full bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-indigo-700 sm:inline-flex"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Post Item
          </button>
        </div>
      </div>

      {/* Calm Single-Row Search + Type Toggle + Collapsible Filters Button */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-3 shadow-soft dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={filters.query}
              onChange={(e) => setFilters((prev) => ({ ...prev, query: e.target.value }))}
              placeholder="Search earbuds, keys, backpack..."
              aria-label="Search campus listings"
              className="w-full rounded-xl bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:bg-slate-950/70 dark:text-white"
            />
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex flex-1 rounded-xl bg-slate-100 p-1 sm:flex-none dark:bg-slate-800">
              {(
                [
                  { value: 'all', label: 'All' },
                  { value: 'lost', label: 'Lost' },
                  { value: 'found', label: 'Found' },
                ] as const
              ).map((item) => {
                const active = filters.type === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setFilters((prev) => ({ ...prev, type: item.value }))}
                    aria-pressed={active}
                    className={`flex-1 rounded-lg px-3.5 py-1.5 text-xs font-bold transition sm:flex-none ${
                      active
                        ? item.value === 'lost'
                          ? 'bg-lost-600 text-white shadow-sm'
                          : item.value === 'found'
                            ? 'bg-found-600 text-white shadow-sm'
                            : 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setFiltersOpen((prev) => !prev)}
              aria-expanded={filtersOpen}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                filtersOpen || activeExtraFilterCount > 0
                  ? 'border-indigo-300 bg-indigo-50 text-indigo-700 dark:border-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              Filters
              {activeExtraFilterCount > 0 && (
                <span className="flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-indigo-600 px-1 text-[10px] text-white">
                  {activeExtraFilterCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Collapsible Extra Filters */}
        <AnimatePresence initial={false}>
          {filtersOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="mt-3 grid grid-cols-1 gap-3 border-t border-slate-100 pt-3 sm:grid-cols-2 lg:grid-cols-4 dark:border-slate-800">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-500">Campus Area</label>
                  <select
                    value={filters.location}
                    onChange={(e) => setFilters((prev) => ({ ...prev, location: e.target.value as ListingFilters['location'] }))}
                    className={selectClass}
                  >
                    <option value="all">Anywhere on campus</option>
                    {CAMPUS_ZONES.map((z) => (
                      <option key={z.id} value={z.id}>{z.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-500">Status</label>
                  <select
                    value={filters.status}
                    onChange={(e) => setFilters((prev) => ({ ...prev, status: e.target.value as ListingFilters['status'] }))}
                    className={selectClass}
                  >
                    <option value="all">Any status</option>
                    {LISTING_STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-500">Date</label>
                  <select
                    value={filters.dateRange}
                    onChange={(e) => setFilters((prev) => ({ ...prev, dateRange: e.target.value as ListingFilters['dateRange'] }))}
                    className={selectClass}
                  >
                    <option value="all">Any date</option>
                    <option value="24h">Last 24 hours</option>
                    <option value="7d">Last 7 days</option>
                    <option value="30d">Last 30 days</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-500">Sort by</label>
                  <select
                    value={filters.sort}
                    onChange={(e) => setFilters((prev) => ({ ...prev, sort: e.target.value as ListingFilters['sort'] }))}
                    className={selectClass}
                  >
                    <option value="newest">Newest first</option>
                    <option value="oldest">Oldest first</option>
                    <option value="title">Title (A–Z)</option>
                  </select>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Category Chips + Reset */}
      <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-2">
        <button
          type="button"
          onClick={() => setFilters((prev) => ({ ...prev, category: 'all' }))}
          className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
            filters.category === 'all'
              ? 'bg-slate-950 text-white dark:bg-indigo-600'
              : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-800'
          }`}
        >
          All
        </button>
        {CATEGORIES.map((cat) => {
          const active = filters.category === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setFilters((prev) => ({ ...prev, category: cat.id }))}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-800'
              }`}
            >
              <CategoryIcon category={cat.id} className="h-3.5 w-3.5" />
              {cat.shortLabel}
            </button>
          );
        })}

        {hasAnyFilter && (
          <button
            type="button"
            onClick={resetFilters}
            className="ml-auto inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
          >
            <X className="h-3.5 w-3.5" />
            Reset
          </button>
        )}
      </div>

      {/* Results */}
      <div className="mt-5">
        {viewMode === 'map' ? (
          <CampusZoneMap listings={filtered} />
        ) : filtered.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((listing, idx) => (
              <motion.div
                key={listing.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, delay: Math.min(idx * 0.03, 0.18) }}
              >
                <ListingCard listing={listing} />
              </motion.div>
            ))}
          </div>
        ) : (
          <EmptyState
            title="No matching items found"
            description="Try removing a filter or searching a shorter word."
            actionLabel="Clear Filters"
            onAction={resetFilters}
            secondaryLabel="Post an Item"
            onSecondary={() => navigate('/create?type=lost')}
          />
        )}
      </div>
    </div>
  );
}
