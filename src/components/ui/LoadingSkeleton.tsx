export function ListingGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div
      className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
      aria-label="Loading listings"
      role="status"
    >
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="aspect-[16/10] w-full animate-pulse bg-slate-200/80 dark:bg-slate-800" />
          <div className="space-y-3 p-4">
            <div className="h-4 w-24 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-5 w-4/5 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-3.5 w-full animate-pulse rounded bg-slate-100 dark:bg-slate-800/60" />
            <div className="flex items-center justify-between pt-2">
              <div className="h-3.5 w-28 animate-pulse rounded bg-slate-100 dark:bg-slate-800/60" />
              <div className="h-3.5 w-16 animate-pulse rounded bg-slate-100 dark:bg-slate-800/60" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
