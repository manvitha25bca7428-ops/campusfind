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
import { isWithinDateRange } from '../utils/date';
import { Hero3DScene } from '../components/hero/Hero3DScene';
import { FilterBar } from '../components/listings/FilterBar';
import { ListingCard } from '../components/listings/ListingCard';
import { EmptyState } from '../components/ui/EmptyState';
import { CategoryIcon } from '../components/ui/CategoryIcon';

export function HomePage() {
  const { publicListings, filters, setFilters, resetFilters, navigate, setCommandPaletteOpen } = useApp();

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
        if (filters.location !== 'all' && item.locationZone !== filters.location) return false;
        if (filters.status !== 'all' && item.status !== filters.status) return false;
        if (!isWithinDateRange(item.eventDate, filters.dateRange)) return false;
        if (q) {
          const hay = `${item.title} ${item.description} ${item.locationHint}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 6);
  }, [publicListings, filters]);

  const handleHeroCategory = (category: CategoryId) => {
    setFilters((prev) => ({ ...prev, category }));
    navigate(`/browse?category=${category}`);
  };

  return (
    <div>
      {/* Split Hero Section */}
      <section className="hero-mesh relative overflow-hidden border-b border-slate-200/70 dark:border-slate-800/80">
        <div aria-hidden="true" className="dot-grid pointer-events-none absolute inset-0 opacity-50" />
        <div className="relative mx-auto max-w-7xl px-4 pb-14 pt-10 sm:px-6 sm:pb-20 sm:pt-14 lg:px-8 lg:pt-16">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
            {/* Left Side: Headline, Subcopy, Unified Search Bar & CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6"
            >
              <div className="glass-card inline-flex items-center gap-2 rounded-full border border-indigo-200/90 px-3.5 py-1.5 text-xs font-semibold text-indigo-800 shadow-sm dark:border-indigo-800/70 dark:text-indigo-300">
                <Sparkles className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                Trusted Campus Lost &amp; Found Network
              </div>

              <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.07] tracking-tight text-slate-950 sm:text-5xl lg:text-[54px] dark:text-white">
                Lost it on campus?{' '}
                <span className="bg-gradient-to-r from-indigo-600 via-blue-600 to-emerald-600 bg-clip-text text-transparent dark:from-indigo-400 dark:via-sky-400 dark:to-emerald-400">
                  Bring it back safely.
                </span>
              </h1>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
                Report misplaced belongings, post found items, and verify ownership privately with a 4-digit return code—never exposing personal contact info.
              </p>

              {/* Unified Search Bar inside Left Hero Column */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  navigate('/browse');
                }}
                className="mt-6 flex max-w-xl items-center gap-2 rounded-2xl border border-slate-300/90 bg-white/95 p-1.5 shadow-card backdrop-blur focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-900/90"
              >
                <Search className="ml-2.5 h-4.5 w-4.5 shrink-0 text-slate-400" aria-hidden="true" />
                <input
                  type="search"
                  value={filters.query}
                  onChange={(e) => setFilters((prev) => ({ ...prev, query: e.target.value }))}
                  placeholder="Search earbuds, keys, backpack, library..."
                  aria-label="Search campus listings"
                  className="w-full bg-transparent py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-white"
                />
                <button
                  type="button"
                  onClick={() => setCommandPaletteOpen(true)}
                  className="hidden shrink-0 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[10px] font-bold text-slate-500 sm:inline-block dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400"
                  title="Open quick search"
                >
                  ⌘K
                </button>
                <button
                  type="submit"
                  className="shrink-0 rounded-xl bg-slate-950 px-4 py-2 text-xs font-bold text-white transition hover:bg-indigo-600 dark:bg-indigo-600 dark:hover:bg-indigo-500"
                >
                  Search
                </button>
              </form>

              {/* Prominent CTAs */}
              <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={() => navigate('/create?type=lost')}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-lost-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-lost-600/20 transition hover:-translate-y-0.5 hover:bg-lost-700"
                >
                  <Upload className="h-4.5 w-4.5" aria-hidden="true" />
                  Report a Lost Item
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/create?type=found')}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-found-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-found-600/20 transition hover:-translate-y-0.5 hover:bg-found-700"
                >
                  <CheckCircle2 className="h-4.5 w-4.5" aria-hidden="true" />
                  I Found an Item
                </button>
              </div>
            </motion.div>

            {/* Right Side: Interactive 3D Floating Showcase */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6"
            >
              <Hero3DScene onSelectCategory={handleHeroCategory} />
            </motion.div>
          </div>

          {/* Crisp Live Campus Stats Strip */}
          <div className="mt-12 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              {
                label: 'Items Reunited',
                value: stats.reunited,
                sub: 'Verified safe desk returns',
                icon: <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />,
                tone: 'bg-emerald-50 dark:bg-emerald-950/50',
              },
              {
                label: 'Active Listings',
                value: stats.active,
                sub: 'Open & pending claims right now',
                icon: <Sparkles className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />,
                tone: 'bg-indigo-50 dark:bg-indigo-950/50',
              },
              {
                label: 'Average Return Time',
                value: stats.avgReturnLabel,
                sub: 'Computed from demo return logs',
                icon: <Clock className="h-5 w-5 text-amber-600 dark:text-amber-400" />,
                tone: 'bg-amber-50 dark:bg-amber-950/50',
              },
            ].map((s) => (
              <div
                key={s.label}
                className="glass-card flex items-center gap-4 rounded-2xl border border-slate-200/80 p-4 shadow-soft dark:border-slate-800"
              >
                <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${s.tone}`}>
                  {s.icon}
                </span>
                <div>
                  <p className="font-display text-2xl font-extrabold text-slate-900 dark:text-white">
                    {s.value}
                  </p>
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-300">{s.label}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">{s.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Multi-Filter Controls */}
      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        <FilterBar
          filters={filters}
          onChange={setFilters}
          onReset={resetFilters}
          totalResults={recentListings.length}
          compact
          onSubmitSearch={() => navigate('/browse')}
        />

        {/* Quick Category Pills */}
        <div className="mt-5 flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleHeroCategory(cat.id)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition hover:-translate-y-0.5 hover:shadow-sm ${cat.bg} ${cat.color} ${cat.border}`}
            >
              <CategoryIcon category={cat.id} className="h-3.5 w-3.5" />
              {cat.shortLabel}
            </button>
          ))}
        </div>
      </section>

      {/* Recent Listings Grid with Staggered Framer Motion Entrance */}
      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Recent Campus Listings
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Latest lost and found reports across campus zones.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => navigate('/browse?view=map')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50/70 px-4 py-2 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300 dark:hover:bg-indigo-900/70"
            >
              <MapPin className="h-4 w-4" aria-hidden="true" />
              Campus Map
            </button>
            <button
              type="button"
              onClick={() => navigate('/browse')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Browse all {publicListings.length}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {recentListings.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {recentListings.map((listing, idx) => (
              <motion.div
                key={listing.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.35, delay: Math.min(idx * 0.05, 0.25) }}
              >
                <ListingCard listing={listing} />
              </motion.div>
            ))}
          </div>
        ) : (
          <EmptyState
            title="No listings match your current filters"
            description="Try widening your search terms, switching between Lost and Found, or clearing active filters."
            actionLabel="Clear Filters"
            onAction={resetFilters}
            secondaryLabel="Report a Lost Item"
            onSecondary={() => navigate('/create?type=lost')}
          />
        )}
      </section>

      {/* 3-Step How It Works */}
      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-slate-200/80 bg-white p-8 shadow-soft sm:p-12 dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
              How CampusFind Works
            </span>
            <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Three simple steps to a safe return
            </h2>
            <p className="mt-2 text-sm text-slate-600 sm:text-base dark:text-slate-400">
              Built around privacy, 4-digit code verification, and staffed public campus desks.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                step: '01',
                title: 'Post & Print QR Poster',
                desc: 'Share an approximate zone, photos, and optional appreciation note—or print a privacy-safe QR flyer for campus boards.',
                icon: <Search className="h-6 w-6" aria-hidden="true" />,
                tone: 'from-indigo-600 to-blue-600',
              },
              {
                step: '02',
                title: 'Verify Privately',
                desc: 'Smart Potential Matches flag similar opposite-type posts. Claimants answer your verification question strictly in private.',
                icon: <Lock className="h-6 w-6" aria-hidden="true" />,
                tone: 'from-blue-600 to-violet-600',
              },
              {
                step: '03',
                title: '4-Digit Safe Handoff',
                desc: 'Accepting generates a private 4-digit Return Verification Code and checklist for staffed daytime campus desk meetups.',
                icon: <ShieldCheck className="h-6 w-6" aria-hidden="true" />,
                tone: 'from-emerald-600 to-teal-600',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="group relative rounded-2xl border border-slate-200/80 bg-slate-50/70 p-6 transition hover:-translate-y-1 hover:bg-white hover:shadow-card dark:border-slate-800 dark:bg-slate-800/40 dark:hover:bg-slate-800"
              >
                <div className="flex items-center justify-between">
                  <div className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${item.tone} text-white shadow-md`}>
                    {item.icon}
                  </div>
                  <span className="font-display text-2xl font-extrabold text-slate-300 dark:text-slate-700">
                    {item.step}
                  </span>
                </div>
                <h3 className="mt-5 font-display text-lg font-bold text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-900 p-6 text-white sm:flex-row sm:items-center sm:p-7">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-emerald-300">
                <MapPin className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-display text-base font-bold sm:text-lg">
                  Always exchange items at a staffed campus desk
                </h3>
                <p className="mt-0.5 text-sm text-indigo-100/90">
                  Campus Security (24/7), Main Library Reception, and Student Union Information Desk.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate('/safety')}
              className="shrink-0 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-slate-950 shadow-sm transition hover:bg-indigo-50"
            >
              Read Safety Guide
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
