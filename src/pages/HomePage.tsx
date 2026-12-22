import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Lock,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Upload,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CategoryId } from '../types';
import { CATEGORIES } from '../data/constants';
import { Hero3DScene } from '../components/hero/Hero3DScene';
import { ListingCard } from '../components/listings/ListingCard';
import { EmptyState } from '../components/ui/EmptyState';
import { CategoryIcon } from '../components/ui/CategoryIcon';

export function HomePage() {
  const { publicListings, filters, setFilters, resetFilters, navigate } = useApp();

  const stats = useMemo(() => {
    const active = publicListings.filter(
      (l) => l.status === 'Open' || l.status === 'Claim Pending'
    ).length;
    const returnedItems = publicListings.filter((l) => l.status === 'Returned');
    const durationsHrs = returnedItems
      .filter((l) => l.returnedAt)
      .map(
        (l) =>
          (new Date(l.returnedAt as string).getTime() - new Date(l.createdAt).getTime()) /
          (1000 * 60 * 60)
      )
      .filter((h) => h > 0 && h < 720);
    const avgHours =
      durationsHrs.length > 0
        ? Math.round(durationsHrs.reduce((a, b) => a + b, 0) / durationsHrs.length)
        : 24;

    return {
      reunited: returnedItems.length,
      active,
      avgReturnLabel: avgHours < 24 ? `${avgHours}h` : `${(avgHours / 24).toFixed(1)}d`,
    };
  }, [publicListings]);

  const recentListings = useMemo(() => {
    const q = filters.query.trim().toLowerCase();
    return publicListings
      .filter((item) => {
        if (filters.type !== 'all' && item.type !== filters.type) return false;
        if (filters.category !== 'all' && item.category !== filters.category) return false;
        if (q) {
          const hay = `${item.title} ${item.description} ${item.locationHint}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 6);
  }, [publicListings, filters.type, filters.category, filters.query]);

  const handleHeroCategory = (category: CategoryId) => {
    setFilters((prev) => ({ ...prev, category }));
    navigate(`/browse?category=${category}`);
  };

  return (
    <div>
      {/* Clean, Calm Split Hero Section */}
      <section className="hero-mesh relative overflow-hidden border-b border-slate-200/70 dark:border-slate-800/80">
        <div aria-hidden="true" className="dot-grid pointer-events-none absolute inset-0 opacity-45" />
        <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6 sm:pb-20 sm:pt-14 lg:px-8 lg:pt-16">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
            {/* Left Side: One clear headline, ONE search bar, two friendly buttons */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6"
            >
              <span className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Campus Lost &amp; Found
              </span>

              <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-slate-950 sm:text-5xl lg:text-[54px] dark:text-white">
                Lost something?{' '}
                <span className="bg-gradient-to-r from-indigo-600 to-emerald-600 bg-clip-text text-transparent dark:from-indigo-400 dark:to-emerald-400">
                  We&apos;ll help you find it.
                </span>
              </h1>

              <p className="mt-4 max-w-lg text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
                Search items found around campus or post what you misplaced. Your personal contact info always stays private.
              </p>

              {/* ONE clean, big, friendly Search Bar */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  navigate('/browse');
                }}
                className="mt-7 flex max-w-xl items-center gap-2 rounded-2xl border border-slate-300/90 bg-white p-2 shadow-card focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-500/15 dark:border-slate-700 dark:bg-slate-900"
              >
                <Search className="ml-2.5 h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
                <input
                  type="search"
                  value={filters.query}
                  onChange={(e) => setFilters((prev) => ({ ...prev, query: e.target.value }))}
                  placeholder="Try &ldquo;earbuds&rdquo;, &ldquo;keys&rdquo;, or &ldquo;library&rdquo;..."
                  aria-label="Search campus listings"
                  className="w-full bg-transparent py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none sm:text-base dark:text-white"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700"
                >
                  Search
                </button>
              </form>

              {/* Two clear, welcoming CTAs */}
              <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={() => navigate('/create?type=lost')}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-lost-600 px-6 py-3.5 text-sm font-bold text-white shadow-md shadow-lost-600/20 transition hover:-translate-y-0.5 hover:bg-lost-700"
                >
                  <Upload className="h-4.5 w-4.5" aria-hidden="true" />
                  Report a Lost Item
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/create?type=found')}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-found-600 px-6 py-3.5 text-sm font-bold text-white shadow-md shadow-found-600/20 transition hover:-translate-y-0.5 hover:bg-found-700"
                >
                  <CheckCircle2 className="h-4.5 w-4.5" aria-hidden="true" />
                  I Found an Item
                </button>
              </div>

              {/* Subtle inline live stats instead of heavy extra boxes */}
              <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3 border-t border-slate-200/80 pt-6 text-sm dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="font-display text-xl font-extrabold text-emerald-600 dark:text-emerald-400">
                    {stats.reunited}
                  </span>
                  <span className="text-slate-600 dark:text-slate-400">reunited</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-display text-xl font-extrabold text-indigo-600 dark:text-indigo-400">
                    {stats.active}
                  </span>
                  <span className="text-slate-600 dark:text-slate-400">active now</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-amber-500" aria-hidden="true" />
                  <span className="font-display text-xl font-extrabold text-slate-900 dark:text-white">
                    {stats.avgReturnLabel}
                  </span>
                  <span className="text-slate-600 dark:text-slate-400">avg return</span>
                </div>
              </div>
            </motion.div>

            {/* Right Side: Interactive 3D Floating Visual */}
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6"
            >
              <Hero3DScene onSelectCategory={handleHeroCategory} />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Browse by Category — clean scannable row */}
      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          <button
            type="button"
            onClick={() => setFilters((prev) => ({ ...prev, category: 'all' }))}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${
              filters.category === 'all'
                ? 'bg-slate-950 text-white dark:bg-indigo-600'
                : 'bg-white text-slate-700 shadow-sm ring-1 ring-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-800'
            }`}
          >
            All items
          </button>
          {CATEGORIES.map((cat) => {
            const active = filters.category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() =>
                  setFilters((prev) => ({
                    ...prev,
                    category: prev.category === cat.id ? 'all' : cat.id,
                  }))
                }
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
                  active
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-white text-slate-700 shadow-sm ring-1 ring-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-800'
                }`}
              >
                <CategoryIcon category={cat.id} className="h-3.5 w-3.5" />
                {cat.shortLabel}
              </button>
            );
          })}
        </div>
      </section>

      {/* Recent Listings Grid — clean All / Lost / Found pills */}
      <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Recent items
            </h2>
            <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
              Tap any card to view details, matches, or submit a private claim.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div
              className="inline-flex rounded-full bg-slate-200/70 p-1 dark:bg-slate-800"
              role="group"
              aria-label="Filter recent items"
            >
              {(
                [
                  { value: 'all', label: 'All' },
                  { value: 'lost', label: 'Lost' },
                  { value: 'found', label: 'Found' },
                ] as const
              ).map((t) => {
                const active = filters.type === t.value;
                return (
                  <button
                    key={t.value}
                    type="button"
                    onClick={() => setFilters((prev) => ({ ...prev, type: t.value }))}
                    className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                      active
                        ? t.value === 'lost'
                          ? 'bg-lost-600 text-white shadow-sm'
                          : t.value === 'found'
                            ? 'bg-found-600 text-white shadow-sm'
                            : 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => navigate('/browse')}
              className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-semibold text-indigo-600 transition hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-950/50"
            >
              See all
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {recentListings.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {recentListings.map((listing, idx) => (
              <motion.div
                key={listing.id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-30px' }}
                transition={{ duration: 0.3, delay: Math.min(idx * 0.04, 0.2) }}
              >
                <ListingCard listing={listing} />
              </motion.div>
            ))}
          </div>
        ) : (
          <EmptyState
            title="No items match right now"
            description="Try switching back to All items or clearing your search."
            actionLabel="Show All Items"
            onAction={resetFilters}
            secondaryLabel="Post an Item"
            onSecondary={() => navigate('/create?type=lost')}
          />
        )}
      </section>

      {/* Simple 3-Step How It Works */}
      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-slate-200/80 bg-white p-8 shadow-soft sm:p-12 dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto max-w-xl text-center">
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              How it works
            </h2>
            <p className="mt-2 text-sm text-slate-600 sm:text-base dark:text-slate-400">
              Simple, safe, and designed for busy students and staff.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
            {[
              {
                step: '1',
                title: 'Post in under a minute',
                desc: 'Add a quick photo and approximate campus zone. No personal contact info is ever shown.',
                icon: <Search className="h-5 w-5" aria-hidden="true" />,
                tone: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300',
              },
              {
                step: '2',
                title: 'Answer one private question',
                desc: 'Only the owner and claimant can read claim messages—keeping your belongings safe.',
                icon: <Lock className="h-5 w-5" aria-hidden="true" />,
                tone: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
              },
              {
                step: '3',
                title: 'Pick up at a campus desk',
                desc: 'Confirm a private 4-digit code together at the Library, Student Union, or Security Desk.',
                icon: <ShieldCheck className="h-5 w-5" aria-hidden="true" />,
                tone: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
              },
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className={`mx-auto flex h-12 w-12 items-center justify-center rounded-2xl ${item.tone}`}>
                  {item.icon}
                </div>
                <h3 className="mt-4 font-display text-base font-bold text-slate-900 dark:text-white">
                  {item.step}. {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-4 rounded-2xl bg-slate-950 p-6 text-white sm:flex-row dark:bg-indigo-950/60">
            <div className="flex items-center gap-3 text-center sm:text-left">
              <MapPin className="hidden h-5 w-5 shrink-0 text-emerald-400 sm:block" aria-hidden="true" />
              <p className="text-sm text-slate-200">
                <strong className="text-white">Prefer browsing by building?</strong> Open the interactive Campus Zone Map.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/browse?view=map')}
              className="shrink-0 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-indigo-50"
            >
              Open Campus Map
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
