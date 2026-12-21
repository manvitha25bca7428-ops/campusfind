import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { LayoutGrid, MapPin, Plus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CATEGORIES } from '../data/constants';
import { CategoryId } from '../types';
import { isWithinDateRange } from '../utils/date';
import { FilterBar } from '../components/listings/FilterBar';
import { ListingCard } from '../components/listings/ListingCard';
import { CampusZoneMap } from '../components/listings/CampusZoneMap';
import { EmptyState } from '../components/ui/EmptyState';
import { CategoryIcon } from '../components/ui/CategoryIcon';

export function BrowsePage() {
  const { publicListings, route, filters, setFilters, resetFilters, navigate } = useApp();
  const [viewMode, setViewMode] = useState<'grid' | 'map'>(
    route.page === 'browse' && route.initialView === 'map' ? 'map' : 'grid'
  );

  // Sync URL query params if navigating into browse with presets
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

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Browse Campus Listings
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Filter by category, approximate campus zone, date, item type, and status—or explore the campus zone map.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Grid / Campus Map View Toggle */}
          <div
            className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-sm dark:border-slate-700 dark:bg-slate-800"
            role="group"
            aria-label="Toggle listing view"
          >
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-pressed={viewMode === 'grid'}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                viewMode === 'grid'
                  ? 'bg-slate-950 text-white shadow-sm dark:bg-indigo-600'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
              Grid
            </button>
            <button
              type="button"
              onClick={() => setViewMode('map')}
              aria-pressed={viewMode === 'map'}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                viewMode === 'map'
                  ? 'bg-slate-950 text-white shadow-sm dark:bg-indigo-600'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              Map View
            </button>
          </div>

          <button
            type="button"
            onClick={() => navigate('/create?type=lost')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-lost-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-lost-700"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Report Lost
          </button>
          <button
            type="button"
            onClick={() => navigate('/create?type=found')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-found-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-found-700"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Post Found
          </button>
        </div>
      </div>

      {/* Filters */}
      <FilterBar
        filters={filters}
        onChange={setFilters}
        onReset={resetFilters}
        totalResults={filtered.length}
      />

      {/* Category Quick Chips */}
      <div className="mt-5 flex items-center gap-2 overflow-x-auto pb-2">
        <button
          type="button"
          onClick={() => setFilters((prev) => ({ ...prev, category: 'all' }))}
          className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
            filters.category === 'all'
              ? 'border-slate-950 bg-slate-950 text-white dark:border-indigo-600 dark:bg-indigo-600'
              : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
          }`}
        >
          All Categories
        </button>
        {CATEGORIES.map((cat) => {
          const active = filters.category === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setFilters((prev) => ({ ...prev, category: cat.id }))}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              <CategoryIcon category={cat.id} className="h-3.5 w-3.5" />
              {cat.shortLabel}
            </button>
          );
        })}
      </div>

      {/* Content View */}
      <div className="mt-6">
        {viewMode === 'map' ? (
          <motion.div
            key="map-view"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
          >
            <CampusZoneMap listings={filtered} />
          </motion.div>
        ) : filtered.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((listing, idx) => (
              <motion.div
                key={listing.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.24, delay: Math.min(idx * 0.03, 0.2) }}
              >
                <ListingCard listing={listing} />
              </motion.div>
            ))}
          </div>
        ) : (
          <EmptyState
            title="No matching items found"
            description="No listings matched all selected filters. Try clearing one or two filters, or post your own report so the campus community can help."
            actionLabel="Clear All Filters"
            onAction={resetFilters}
            secondaryLabel="Post a Listing"
            onSecondary={() => navigate('/create?type=lost')}
          />
        )}
      </div>
    </div>
  );
}
