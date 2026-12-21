import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell,
  Compass,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Plus,
  Search,
  ShieldAlert,
  Sun,
  UserCircle2,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DEMO_BANNER_TEXT } from '../../data/constants';
import { formatRelativeDate } from '../../utils/date';

export function Navbar() {
  const {
    currentUser,
    route,
    navigate,
    signOut,
    unreadIncomingClaimsCount,
    openReportsCount,
    theme,
    toggleTheme,
    setCommandPaletteOpen,
    myNotifications,
    unreadNotificationsCount,
    markNotificationRead,
    markAllNotificationsRead,
  } = useApp();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const go = (path: string) => {
    setMobileOpen(false);
    setNotifOpen(false);
    navigate(path);
  };

  const navLinkClass = (active: boolean) =>
    `inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium transition ${
      active
        ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/70 dark:hover:text-white'
    }`;

  return (
    <header className="no-print sticky top-0 z-40">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Subtle transparent demo storage notice */}
      <div className="border-b border-indigo-900/20 bg-slate-950 px-4 py-1.5 text-center text-[11px] font-medium text-indigo-100 dark:border-slate-800 dark:bg-black/80">
        <span className="inline-flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
          {DEMO_BANNER_TEXT}
        </span>
      </div>

      {/* Main Glassmorphic Nav */}
      <nav
        aria-label="Primary navigation"
        className="glass-nav border-b border-slate-200/80 shadow-soft dark:border-slate-800/80"
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          {/* Brand */}
          <button
            type="button"
            onClick={() => go('/')}
            className="flex shrink-0 items-center gap-2.5 rounded-xl text-left transition hover:opacity-90"
            aria-label="CampusFind Home"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-blue-600 text-white shadow-md shadow-indigo-500/20">
              <Compass className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="leading-tight">
              <span className="block font-display text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                Campus<span className="text-indigo-600 dark:text-indigo-400">Find</span>
              </span>
              <span className="hidden text-[10px] font-semibold uppercase tracking-wider text-slate-500 sm:block dark:text-slate-400">
                Lost &amp; Found
              </span>
            </span>
          </button>

          {/* Desktop Navigation */}
          <div className="hidden items-center gap-0.5 lg:flex">
            <button type="button" onClick={() => go('/')} className={navLinkClass(route.page === 'home')}>
              Home
            </button>
            <button type="button" onClick={() => go('/browse')} className={navLinkClass(route.page === 'browse')}>
              Browse
            </button>
            <button type="button" onClick={() => go('/safety')} className={navLinkClass(route.page === 'safety')}>
              Safety
            </button>
            {currentUser && (
              <button
                type="button"
                onClick={() => go('/dashboard')}
                className={navLinkClass(route.page === 'dashboard')}
              >
                <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                Dashboard
                {unreadIncomingClaimsCount > 0 && (
                  <span className="ml-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-lost-600 px-1.5 text-[11px] font-bold text-white">
                    {unreadIncomingClaimsCount}
                  </span>
                )}
              </button>
            )}
            {currentUser?.role === 'admin' && (
              <button
                type="button"
                onClick={() => go('/admin')}
                className={navLinkClass(route.page === 'admin')}
              >
                <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                Moderation
                {openReportsCount > 0 && (
                  <span className="ml-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-600 px-1.5 text-[11px] font-bold text-white">
                    {openReportsCount}
                  </span>
                )}
              </button>
            )}
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2">
            {/* Quick Search Cmd+K Trigger */}
            <button
              type="button"
              onClick={() => setCommandPaletteOpen(true)}
              aria-label="Open quick search"
              className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/90 px-3 py-1.5 text-xs font-medium text-slate-500 transition hover:border-slate-300 hover:bg-white hover:text-slate-800 sm:inline-flex dark:border-slate-700/80 dark:bg-slate-800/70 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden xl:inline">Search...</span>
              <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-400">
                ⌘K
              </kbd>
            </button>

            {/* Light / Dark Mode Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700/80 dark:bg-slate-800/80 dark:text-amber-300 dark:hover:bg-slate-700"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {/* Notification Bell (when signed in) */}
            {currentUser && (
              <div ref={notifRef} className="relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen((prev) => !prev)}
                  aria-label={`Notifications (${unreadNotificationsCount} unread)`}
                  aria-expanded={notifOpen}
                  className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700/80 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:bg-slate-700"
                >
                  <Bell className="h-4 w-4" />
                  {unreadNotificationsCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white ring-2 ring-white dark:ring-slate-900">
                      {unreadNotificationsCount}
                    </span>
                  )}
                </button>

                <AnimatePresence>
                  {notifOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.96 }}
                      transition={{ duration: 0.16 }}
                      className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900"
                    >
                      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-800">
                        <span className="text-sm font-bold text-slate-900 dark:text-white">
                          Notifications
                        </span>
                        {unreadNotificationsCount > 0 && (
                          <button
                            type="button"
                            onClick={markAllNotificationsRead}
                            className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                          >
                            Mark all read
                          </button>
                        )}
                      </div>
                      <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                        {myNotifications.length === 0 ? (
                          <p className="px-4 py-8 text-center text-xs text-slate-500 dark:text-slate-400">
                            No notifications yet.
                          </p>
                        ) : (
                          myNotifications.slice(0, 6).map((n) => (
                            <button
                              key={n.id}
                              type="button"
                              onClick={() => {
                                markNotificationRead(n.id);
                                setNotifOpen(false);
                                navigate(n.link);
                              }}
                              className={`block w-full px-4 py-3 text-left transition hover:bg-slate-50 dark:hover:bg-slate-800/70 ${
                                !n.read ? 'bg-indigo-50/50 dark:bg-indigo-950/30' : ''
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                                  {n.title}
                                </p>
                                {!n.read && (
                                  <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-indigo-600" />
                                )}
                              </div>
                              <p className="mt-0.5 text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                                {n.body}
                              </p>
                              <p className="mt-1 text-[10px] text-slate-400">
                                {formatRelativeDate(n.createdAt)}
                              </p>
                            </button>
                          ))
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => go('/dashboard?tab=notifications')}
                        className="block w-full border-t border-slate-100 bg-slate-50 py-2.5 text-center text-xs font-semibold text-indigo-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-950/60 dark:text-indigo-400 dark:hover:bg-slate-800"
                      >
                        View all in Dashboard
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* Desktop Post + Auth */}
            <div className="hidden items-center gap-2 md:flex">
              <button
                type="button"
                onClick={() => go('/create?type=lost')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm shadow-indigo-500/20 transition hover:bg-indigo-700"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Post
              </button>

              {currentUser ? (
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white pl-2.5 pr-1 py-1 dark:border-slate-700/80 dark:bg-slate-800/80">
                  <button
                    type="button"
                    onClick={() => go('/dashboard')}
                    className="flex items-center gap-2 text-left"
                    title="Open user dashboard"
                  >
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700 dark:bg-indigo-900/70 dark:text-indigo-300">
                      {currentUser.displayName.charAt(0).toUpperCase()}
                    </span>
                    <span className="hidden leading-tight xl:block">
                      <span className="block text-xs font-semibold text-slate-900 dark:text-white">
                        {currentUser.displayName}
                      </span>
                      <span className="block text-[10px] capitalize text-slate-500 dark:text-slate-400">
                        {currentUser.role === 'admin' ? 'Moderator' : currentUser.role}
                      </span>
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={signOut}
                    aria-label="Sign out"
                    title="Sign out"
                    className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-white"
                  >
                    <LogOut className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => go('/auth')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  <UserCircle2 className="h-4 w-4" aria-hidden="true" />
                  Sign In
                </button>
              )}
            </div>

            {/* Mobile Drawer Trigger */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white p-2 text-slate-700 lg:hidden dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden border-t border-slate-200 bg-white px-4 shadow-lg lg:hidden dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex flex-col gap-1 py-3">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    setCommandPaletteOpen(true);
                  }}
                  className="mb-1 flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                >
                  <Search className="h-4 w-4" />
                  Quick search (⌘K)
                </button>
                <button type="button" onClick={() => go('/')} className={navLinkClass(route.page === 'home')}>
                  Home
                </button>
                <button type="button" onClick={() => go('/browse')} className={navLinkClass(route.page === 'browse')}>
                  Browse Listings
                </button>
                <button type="button" onClick={() => go('/browse?view=map')} className={navLinkClass(false)}>
                  Campus Zone Map
                </button>
                <button type="button" onClick={() => go('/safety')} className={navLinkClass(route.page === 'safety')}>
                  Safety &amp; Privacy
                </button>
                {currentUser && (
                  <button
                    type="button"
                    onClick={() => go('/dashboard')}
                    className={navLinkClass(route.page === 'dashboard')}
                  >
                    Dashboard
                    {unreadIncomingClaimsCount > 0 && (
                      <span className="ml-auto rounded-full bg-lost-600 px-2 py-0.5 text-[11px] font-bold text-white">
                        {unreadIncomingClaimsCount}
                      </span>
                    )}
                  </button>
                )}
                {currentUser?.role === 'admin' && (
                  <button
                    type="button"
                    onClick={() => go('/admin')}
                    className={navLinkClass(route.page === 'admin')}
                  >
                    Moderation Panel
                    {openReportsCount > 0 && (
                      <span className="ml-auto rounded-full bg-rose-600 px-2 py-0.5 text-[11px] font-bold text-white">
                        {openReportsCount}
                      </span>
                    )}
                  </button>
                )}
              </div>

              <div className="flex flex-col gap-2 border-t border-slate-100 pb-5 pt-4 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => go('/create?type=lost')}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-lost-600 px-4 py-2.5 text-sm font-semibold text-white"
                >
                  <Plus className="h-4 w-4" />
                  Report a Lost Item
                </button>
                <button
                  type="button"
                  onClick={() => go('/create?type=found')}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-found-600 px-4 py-2.5 text-sm font-semibold text-white"
                >
                  <Plus className="h-4 w-4" />
                  I Found an Item
                </button>
                {currentUser ? (
                  <div className="mt-1 flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 dark:bg-slate-800">
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        {currentUser.displayName}
                      </p>
                      <p className="text-xs capitalize text-slate-500 dark:text-slate-400">
                        {currentUser.role === 'admin' ? 'Campus Moderator' : currentUser.role}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        signOut();
                      }}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200"
                    >
                      Sign Out
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => go('/auth')}
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <UserCircle2 className="h-4 w-4" />
                    Sign In / Sign Up
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  );
}
