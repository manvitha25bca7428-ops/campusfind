import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  LayoutDashboard,
  MapPin,
  Moon,
  Plus,
  Search,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CAMPUS_ZONE_MAP } from '../../data/constants';
import { CategoryIcon } from './CategoryIcon';

export function CommandPalette() {
  const {
    commandPaletteOpen,
    setCommandPaletteOpen,
    publicListings,
    navigate,
    theme,
    toggleTheme,
    currentUser,
  } = useApp();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (commandPaletteOpen) {
      setQuery('');
      setActiveIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [commandPaletteOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matchedListings = publicListings
      .filter((item) => {
        if (!q) return true;
        const zone = CAMPUS_ZONE_MAP[item.locationZone]?.label || '';
        return `${item.title} ${item.category} ${zone} ${item.type}`.toLowerCase().includes(q);
      })
      .slice(0, q ? 6 : 4)
      .map((item) => ({
        id: `lst-${item.id}`,
        group: 'Listings',
        title: item.title,
        subtitle: `${item.type.toUpperCase()} · ${CAMPUS_ZONE_MAP[item.locationZone]?.shortLabel}`,
        icon: <CategoryIcon category={item.category} className="h-4 w-4" />,
        action: () => navigate(`/listing/${item.id}`),
      }));

    const quickActions = [
      {
        id: 'act-lost',
        group: 'Quick Actions',
        title: 'Report a Lost Item',
        subtitle: 'Post a new lost listing with private details',
        icon: <Plus className="h-4 w-4 text-lost-600" />,
        action: () => navigate('/create?type=lost'),
      },
      {
        id: 'act-found',
        group: 'Quick Actions',
        title: 'I Found an Item',
        subtitle: 'Help return an item safely on campus',
        icon: <Plus className="h-4 w-4 text-found-600" />,
        action: () => navigate('/create?type=found'),
      },
      {
        id: 'act-map',
        group: 'Quick Actions',
        title: 'Open Campus Zone Map',
        subtitle: 'Browse pin clusters across campus zones',
        icon: <MapPin className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />,
        action: () => navigate('/browse?view=map'),
      },
      {
        id: 'act-theme',
        group: 'Quick Actions',
        title: `Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`,
        subtitle: 'Toggle appearance preference',
        icon: theme === 'dark' ? <Sun className="h-4 w-4 text-amber-500" /> : <Moon className="h-4 w-4 text-indigo-500" />,
        action: () => toggleTheme(),
      },
      {
        id: 'act-dash',
        group: 'Quick Actions',
        title: currentUser ? 'Open Dashboard' : 'Sign In / Try Demo Account',
        subtitle: currentUser ? 'Manage listings, claims & notifications' : 'Student, Staff & Moderator roles',
        icon: <LayoutDashboard className="h-4 w-4 text-slate-500" />,
        action: () => navigate(currentUser ? '/dashboard' : '/auth'),
      },
      {
        id: 'act-safety',
        group: 'Quick Actions',
        title: 'Safe Return & Privacy Guidelines',
        subtitle: 'Staffed campus desk locations & hours',
        icon: <ShieldCheck className="h-4 w-4 text-emerald-600" />,
        action: () => navigate('/safety'),
      },
    ].filter((a) => !q || `${a.title} ${a.subtitle}`.toLowerCase().includes(q));

    return [...matchedListings, ...quickActions];
  }, [query, publicListings, navigate, theme, toggleTheme, currentUser]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!commandPaletteOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setCommandPaletteOpen(false);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % Math.max(1, results.length));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => (prev - 1 + Math.max(1, results.length)) % Math.max(1, results.length));
      } else if (e.key === 'Enter' && results[activeIndex]) {
        e.preventDefault();
        results[activeIndex].action();
        setCommandPaletteOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [commandPaletteOpen, results, activeIndex, setCommandPaletteOpen]);

  return (
    <AnimatePresence>
      {commandPaletteOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-start justify-center px-4 pt-[12vh]"
          role="dialog"
          aria-modal="true"
          aria-label="Quick search command palette"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setCommandPaletteOpen(false)}
            className="fixed inset-0 bg-slate-950/55 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -8 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="relative z-10 w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xl dark:border-slate-700/80 dark:bg-slate-900"
          >
            {/* Input */}
            <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3.5 dark:border-slate-800">
              <Search className="h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search items, campus zones, or jump to an action..."
                className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100"
              />
              <kbd className="hidden rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500 sm:inline-block dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
                ESC
              </kbd>
            </div>

            {/* Results */}
            <div className="max-h-[55vh] overflow-y-auto p-2">
              {results.length === 0 ? (
                <div className="px-4 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                  No results for &ldquo;{query}&rdquo;. Press Escape to close.
                </div>
              ) : (
                results.map((item, idx) => {
                  const selected = idx === activeIndex;
                  const prevGroup = idx > 0 ? results[idx - 1].group : null;
                  return (
                    <div key={item.id}>
                      {item.group !== prevGroup && (
                        <p className="px-3 pb-1 pt-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                          {item.group}
                        </p>
                      )}
                      <button
                        type="button"
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => {
                          item.action();
                          setCommandPaletteOpen(false);
                        }}
                        className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                          selected
                            ? 'bg-indigo-50 text-indigo-950 dark:bg-indigo-950/60 dark:text-indigo-100'
                            : 'text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/60'
                        }`}
                      >
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
                            selected
                              ? 'border-indigo-200 bg-white text-indigo-600 dark:border-indigo-700 dark:bg-slate-900 dark:text-indigo-300'
                              : 'border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400'
                          }`}
                        >
                          {item.icon}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold">{item.title}</span>
                          <span className="block truncate text-xs text-slate-500 dark:text-slate-400">
                            {item.subtitle}
                          </span>
                        </span>
                        {selected && <ArrowRight className="h-4 w-4 shrink-0 text-indigo-500" />}
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/70 px-4 py-2 text-[11px] text-slate-500 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
              <span>Navigate with ↑ ↓ · Enter to open</span>
              <span>Cmd / Ctrl + K</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
