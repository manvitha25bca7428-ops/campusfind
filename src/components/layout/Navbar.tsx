import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell,
  Compass,
  LayoutDashboard,
  LogOut,
  MapPin,
  Moon,
  Plus,
  Search,
  ShieldAlert,
  Sun,
  UserCircle2,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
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

  const [notifOpen, setNotifOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [showDemoTip, setShowDemoTip] = useState(true);
  const notifRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (userRef.current && !userRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const go = (path: string) => {
    setNotifOpen(false);
    setUserMenuOpen(false);
    navigate(path);
  };

  const navLinkClass = (active: boolean) =>
    `inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium transition ${
      active
        ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/70 dark:hover:text-white'
    }`;

  return (
    <header className="no-print sticky top-0 z-40">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Soft, dismissible Demo Notice */}
      <AnimatePresence>
        {showDemoTip && (
          <motion.div
            initial={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-b border-indigo-100 bg-indigo-50/90 text-indigo-900 dark:border-indigo-900/50 dark:bg-indigo-950/70 dark:text-indigo-200"
          >
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-1.5 text-[11px] sm:px-6 lg:px-8">
              <span className="inline-flex items-center gap-2 font-medium">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                Demo mode — everything saves privately in your browser (no real emails sent).
              </span>
              <button
                type="button"
                onClick={() => setShowDemoTip(false)}
                aria-label="Dismiss demo notice"
                className="rounded-md p-0.5 text-indigo-600 hover:bg-indigo-100 dark:text-indigo-300 dark:hover:bg-indigo-900/60"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Clean, Airy Main Nav */}
      <nav
        aria-label="Primary navigation"
        className="glass-nav border-b border-slate-200/70 dark:border-slate-800/70"
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Brand */}
          <button
            type="button"
            onClick={() => go('/')}
            className="flex shrink-0 items-center gap-2.5 rounded-xl text-left transition hover:opacity-90"
            aria-label="CampusFind Home"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-blue-600 text-white shadow-sm">
              <Compass className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="font-display text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
              Campus<span className="text-indigo-600 dark:text-indigo-400">Find</span>
            </span>
          </button>

          {/* Calm Desktop Nav Links */}
          <div className="hidden items-center gap-1 md:flex">
            <button type="button" onClick={() => go('/')} className={navLinkClass(route.page === 'home')}>
              Home
            </button>
            <button
              type="button"
              onClick={() => go('/browse')}
              className={navLinkClass(route.page === 'browse' && route.initialView !== 'map')}
            >
              Browse
            </button>
            <button
              type="button"
              onClick={() => go('/browse?view=map')}
              className={navLinkClass(route.page === 'browse' && route.initialView === 'map')}
            >
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              Map
            </button>
            <button type="button" onClick={() => go('/safety')} className={navLinkClass(route.page === 'safety')}>
              Safety
            </button>
            {currentUser?.role === 'admin' && (
              <button
                type="button"
                onClick={() => go('/admin')}
                className={navLinkClass(route.page === 'admin')}
              >
                <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                Moderate
                {openReportsCount > 0 && (
                  <span className="ml-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
                    {openReportsCount}
                  </span>
                )}
              </button>
            )}
          </div>

          {/* Right Controls — uncluttered */}
          <div className="flex items-center gap-2">
            {/* Search icon button */}
            <button
              type="button"
              onClick={() => setCommandPaletteOpen(true)}
              aria-label="Open quick search"
              title="Quick search (⌘K)"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              <Search className="h-4 w-4" />
            </button>

            {/* Light / Dark Mode Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800/80 dark:text-amber-300 dark:hover:bg-slate-700"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {/* Notification Bell */}
            {currentUser && (
              <div ref={notifRef} className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen((prev) => !prev);
                    setUserMenuOpen(false);
                  }}
                  aria-label={`Notifications (${unreadNotificationsCount} unread)`}
                  aria-expanded={notifOpen}
                  className="relative flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:bg-slate-700"
                >
                  <Bell className="h-4 w-4" />
                  {unreadNotificationsCount > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white ring-2 ring-white dark:ring-slate-900">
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
                            You&apos;re all caught up!
                          </p>
                        ) : (
                          myNotifications.slice(0, 5).map((n) => (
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
                                {!n.read && <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-indigo-600" />}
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
                        className="block w-full border-t border-slate-100 bg-slate-50 py-2.5 text-center text-xs font-semibold text-indigo-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-950/60 dark:text-indigo-400"
                      >
                        See all updates
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* Primary Post Button (desktop) */}
            <button
              type="button"
              onClick={() => go('/create?type=lost')}
              className="hidden items-center gap-1.5 rounded-full bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-indigo-500/20 transition hover:bg-indigo-700 md:inline-flex"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Post Item
            </button>

            {/* User Avatar Dropdown OR Sign In */}
            {currentUser ? (
              <div ref={userRef} className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setUserMenuOpen((prev) => !prev);
                    setNotifOpen(false);
                  }}
                  aria-label="Open account menu"
                  aria-expanded={userMenuOpen}
                  className="relative flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-blue-600 text-xs font-bold text-white shadow-sm transition hover:opacity-95"
                >
                  {currentUser.displayName.charAt(0).toUpperCase()}
                  {unreadIncomingClaimsCount > 0 && (
                    <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-lost-500 ring-2 ring-white dark:ring-slate-900" />
                  )}
                </button>

                <AnimatePresence>
                  {userMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.96 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900"
                    >
                      <div className="border-b border-slate-100 px-4 py-3 dark:border-slate-800">
                        <p className="text-sm font-bold text-slate-900 dark:text-white">
                          {currentUser.displayName}
                        </p>
                        <p className="text-xs capitalize text-slate-500 dark:text-slate-400">
                          {currentUser.role === 'admin' ? 'Campus Moderator' : currentUser.role}
                        </p>
                      </div>
                      <div className="p-1.5">
                        <button
                          type="button"
                          onClick={() => go('/dashboard')}
                          className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                          <span className="inline-flex items-center gap-2">
                            <LayoutDashboard className="h-4 w-4 text-slate-400" />
                            My Dashboard
                          </span>
                          {unreadIncomingClaimsCount > 0 && (
                            <span className="rounded-full bg-lost-100 px-2 py-0.5 text-[10px] font-bold text-lost-700 dark:bg-lost-950 dark:text-lost-300">
                              {unreadIncomingClaimsCount}
                            </span>
                          )}
                        </button>
                        {currentUser.role === 'admin' && (
                          <button
                            type="button"
                            onClick={() => go('/admin')}
                            className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                          >
                            <span className="inline-flex items-center gap-2">
                              <ShieldAlert className="h-4 w-4 text-rose-500" />
                              Moderation
                            </span>
                            {openReportsCount > 0 && (
                              <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                                {openReportsCount}
                              </span>
                            )}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setUserMenuOpen(false);
                            signOut();
                          }}
                          className="mt-1 flex w-full items-center gap-2 rounded-xl border-t border-slate-100 px-3 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50 dark:border-slate-800 dark:text-rose-400 dark:hover:bg-rose-950/40"
                        >
                          <LogOut className="h-4 w-4" />
                          Sign Out
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => go('/auth')}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <UserCircle2 className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Sign In</span>
              </button>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}
