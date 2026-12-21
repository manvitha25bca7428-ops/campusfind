import { Search, SlidersHorizontal, X } from 'lucide-react';
import { ListingFilters } from '../../types';
import { CAMPUS_ZONES, CATEGORIES, LISTING_STATUSES } from '../../data/constants';

interface FilterBarProps {
  filters: ListingFilters;
  onChange: (next: ListingFilters) => void;
  onReset: () => void;
  totalResults?: number;
  compact?: boolean;
  onSubmitSearch?: () => void;
}

export function FilterBar({
  filters,
  onChange,
  onReset,
  totalResults,
  compact = false,
  onSubmitSearch,
}: FilterBarProps) {
  const hasActive =
    filters.query.trim() !== '' ||
    filters.type !== 'all' ||
    filters.category !== 'all' ||
    filters.location !== 'all' ||
    filters.status !== 'all' ||
    filters.dateRange !== 'all';

  const setField = <K extends keyof ListingFilters>(key: K, value: ListingFilters[K]) => {
    onChange({ ...filters, [key]: value });
  };

  const selectClass =
    'rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200';

  return (
    <div className="glass-card rounded-2xl border border-slate-200/90 p-4 shadow-card sm:p-5 dark:border-slate-800">
      {/* Search Row */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmitSearch?.();
        }}
        className="flex flex-col gap-3 sm:flex-row"
      >
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={filters.query}
            onChange={(e) => setField('query', e.target.value)}
            placeholder="Search earbuds, keys, backpack, library..."
            aria-label="Search campus lost and found listings"
            className="w-full rounded-xl border border-slate-300 bg-slate-50/70 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950/70 dark:text-white dark:focus:bg-slate-950"
          />
        </div>

        {/* Lost / Found segmented toggle */}
        <div
          className="inline-flex shrink-0 rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-700 dark:bg-slate-800"
          role="group"
          aria-label="Filter by lost or found"
        >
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
                onClick={() => setField('type', item.value)}
                aria-pressed={active}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? item.value === 'lost'
                      ? 'bg-lost-600 text-white shadow-sm'
                      : item.value === 'found'
                        ? 'bg-found-600 text-white shadow-sm'
                        : 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {onSubmitSearch && (
          <button
            type="submit"
            className="shrink-0 rounded-xl bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 dark:bg-indigo-600 dark:hover:bg-indigo-500"
          >
            Search
          </button>
        )}
      </form>

      {/* Secondary Filters Grid */}
      <div
        className={`mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 ${
          compact ? 'lg:grid-cols-4' : 'lg:grid-cols-5'
        }`}
      >
        <select
          value={filters.category}
          onChange={(e) => setField('category', e.target.value as ListingFilters['category'])}
          aria-label="Filter by category"
          className={selectClass}
        >
          <option value="all">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>

        <select
          value={filters.location}
          onChange={(e) => setField('location', e.target.value as ListingFilters['location'])}
          aria-label="Filter by campus location"
          className={selectClass}
        >
          <option value="all">All Campus Zones</option>
          {CAMPUS_ZONES.map((z) => (
            <option key={z.id} value={z.id}>
              {z.label}
            </option>
          ))}
        </select>

        <select
          value={filters.status}
          onChange={(e) => setField('status', e.target.value as ListingFilters['status'])}
          aria-label="Filter by listing status"
          className={selectClass}
        >
          <option value="all">All Statuses</option>
          {LISTING_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          value={filters.dateRange}
          onChange={(e) => setField('dateRange', e.target.value as ListingFilters['dateRange'])}
          aria-label="Filter by date range"
          className={selectClass}
        >
          <option value="all">Any Date</option>
          <option value="24h">Last 24 Hours</option>
          <option value="7d">Last 7 Days</option>
          <option value="30d">Last 30 Days</option>
        </select>

        {!compact && (
          <select
            value={filters.sort}
            onChange={(e) => setField('sort', e.target.value as ListingFilters['sort'])}
            aria-label="Sort listings"
            className={selectClass}
          >
            <option value="newest">Sort: Newest First</option>
            <option value="oldest">Sort: Oldest First</option>
            <option value="title">Sort: Title (A–Z)</option>
          </select>
        )}
      </div>

      {/* Active filter summary */}
      {(hasActive || typeof totalResults === 'number') && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
            <SlidersHorizontal className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            {typeof totalResults === 'number' && (
              <span className="font-semibold text-slate-900 dark:text-white">
                {totalResults} {totalResults === 1 ? 'listing' : 'listings'}
              </span>
            )}
            {hasActive && <span className="text-slate-400">·</span>}
            {hasActive && (
              <span className="font-medium text-indigo-700 dark:text-indigo-400">
                Filters active
              </span>
            )}
          </div>

          {hasActive && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              Clear all filters
            </button>
          )}
        </div>
      )}
    </div>
  );
}
