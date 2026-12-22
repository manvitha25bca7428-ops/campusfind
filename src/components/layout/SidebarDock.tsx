import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell,
  ChevronLeft,
  ChevronRight,
  Compass,
  Home,
  LayoutDashboard,
  LogOut,
  MapPin,
  Moon,
  Plus,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sun,
  UserCircle2,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatRelativeDate } from '../../utils/date';

interface SidebarDockProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
}

/**
 * Modern vertical left-side dock (Linear / Notion / Apple style) holding all
 * CampusFind navigation, search, notifications, theme toggle, and account controls.
 * Shown on tablet/desktop (`md:`+). On mobile, a compact top header + bottom bar take over.
 */
export function SidebarDock({ collapsed, onToggleCollapse }: SidebarDockProps) {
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
  const [showDemoTip, setShowDemoTip] = useState(true);
  const notifRef = useRef<HTMLDivElement>(null);
  const notifBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        notifRef.current &&
        !notifRef.current.contains(target) &&
        notifBtnRef.current &&
        !notifBtnRef.current.contains(target)
      ) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const go = (path: string) => {
    setNotifOpen(false);
    navigate(path);
  };

  const navItemClass = (active: boolean) =>
    `group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
      collapsed ? 'justify-center px-0' : ''
    } ${
      active
        ? 'bg-indigo-50 text-indigo-700 shadow-sm ring-1 ring-indigo-200/70 dark:bg-indigo-950/80 dark:text-indigo-300 dark:ring-indigo-800/70'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-white'
    }`;

  const renderBadge = (count: number, tone: 'amber' | 'rose') => {
    if (count <= 0) return null;
    const bg = tone === 'rose' ? 'bg-rose-600' : 'bg-lost-600';
    if (collapsed) {
      return (
        <span
          className={`absolute right-2 top-2 h-2.5 w-2.5 rounded-full ${bg} ring-2 ring-white dark:ring-slate-900`}
        />
      );
    }
    return (
      <span
        className={`ml-auto flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-bold text-white ${bg}`}
      >
        {count}
      </span>
    );
  };

  const mainItems = [
    {
      label: 'Home',
      icon: <Home className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />,
      active: route.page === 'home',
      path: '/',
      badge: 0,
      badgeTone: 'amber' as const,
    },
    {
      label: 'Browse',
      icon: <Search className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />,
      active: route.page === 'browse' && route.initialView !== 'map',
      path: '/browse',
      badge: 0,
      badgeTone: 'amber' as const,
    },
    {
      label: 'Campus Map',
      icon: <MapPin className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />,
      active: route.page === 'browse' && route.initialView === 'map',
      path: '/browse?view=map',
      badge: 0,
      badgeTone: 'amber' as const,
    },
    {
      label: 'Safety',
      icon: <ShieldCheck className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />,
      active: route.page === 'safety',
      path: '/safety',
      badge: 0,
      badgeTone: 'amber' as const,
    },
  ];

  return (
    <>
      {/* Desktop / Tablet Vertical Left Sidebar Dock */}
      <aside
        aria-label="Primary side dock navigation"
        className={`no-print fixed bottom-0 left-0 top-0 z-40 hidden flex-col border-r border-slate-200/80 bg-white/95 backdrop-blur-xl transition-[width] duration-200 ease-out md:flex dark:border-slate-800/80 dark:bg-[#0E1422]/95 ${
          collapsed ? 'w-[76px]' : 'w-[236px]'
        }`}
      >
        {/* Collapse Toggle Pill on Right Edge */}
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Expand sidebar dock' : 'Collapse sidebar dock'}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="absolute -right-3 top-7 z-50 flex h-6 w-6 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm transition hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
        >
          {collapsed ? <ChevronRight className="h-3.5 w-3.5" /> : <ChevronLeft className="h-3.5 w-3.5" />}
        </button>

        {/* Brand */}
        <div className="flex h-16 shrink-0 items-center px-4">
          <button
            type="button"
            onClick={() => go('/')}
            className={`flex items-center gap-2.5 overflow-hidden text-left transition hover:opacity-90 ${
              collapsed ? 'mx-auto' : ''
            }`}
            aria-label="CampusFind Home"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-blue-600 text-white shadow-md shadow-indigo-500/20">
              <Compass className="h-5 w-5" aria-hidden="true" />
            </span>
            {!collapsed && (
              <span className="truncate font-display text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                Campus<span className="text-indigo-600 dark:text-indigo-400">Find</span>
              </span>
            )}
          </button>
        </div>

        {/* Primary CTA */}
        <div className="px-3 pb-3">
          <button
            type="button"
            onClick={() => go('/create?type=lost')}
            title="Post a Lost or Found Item"
            aria-label="Post Item"
            className={`flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-2.5 text-sm font-bold text-white shadow-md shadow-indigo-500/20 transition hover:bg-indigo-700 active:scale-[0.98] ${
              collapsed ? 'px-0' : 'px-4'
            }`}
          >
            <Plus className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
            {!collapsed && <span>Post Item</span>}
          </button>
        </div>

        {/* Vertical Navigation Stack */}
        <div className="flex-1 overflow-y-auto px-3 py-2">
          {!collapsed && (
            <p className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Menu
            </p>
          )}
          <div className="space-y-1">
            {mainItems.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => go(item.path)}
                title={collapsed ? item.label : undefined}
                aria-current={item.active ? 'page' : undefined}
                className={navItemClass(item.active)}
              >
                {item.icon}
                {!collapsed && <span className="truncate">{item.label}</span>}
                {renderBadge(item.badge, item.badgeTone)}
              </button>
            ))}

            {currentUser && (
              <button
                type="button"
                onClick={() => go('/dashboard')}
                title={collapsed ? 'Dashboard' : undefined}
                aria-current={route.page === 'dashboard' ? 'page' : undefined}
                className={navItemClass(route.page === 'dashboard')}
              >
                <LayoutDashboard className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                {!collapsed && <span className="truncate">Dashboard</span>}
                {renderBadge(unreadIncomingClaimsCount, 'amber')}
              </button>
            )}

            {currentUser?.role === 'admin' && (
              <button
                type="button"
                onClick={() => go('/admin')}
                title={collapsed ? 'Moderation' : undefined}
                aria-current={route.page === 'admin' ? 'page' : undefined}
                className={navItemClass(route.page === 'admin')}
              >
                <ShieldAlert className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                {!collapsed && <span className="truncate">Moderation</span>}
                {renderBadge(openReportsCount, 'rose')}
              </button>
            )}
          </div>

          {/* Utility Dock Items */}
          <div className="my-4 border-t border-slate-100 dark:border-slate-800/80" />
          {!collapsed && (
            <p className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Tools
            </p>
          )}
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => setCommandPaletteOpen(true)}
              title="Quick Search (⌘K)"
              className={navItemClass(false)}
            >
              <Search className="h-[18px] w-[18px] shrink-0 text-indigo-500" aria-hidden="true" />
              {!collapsed && (
                <>
                  <span className="truncate">Quick Search</span>
                  <kbd className="ml-auto rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
                    ⌘K
                  </kbd>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className={navItemClass(false)}
            >
              {theme === 'dark' ? (
                <Sun className="h-[18px] w-[18px] shrink-0 text-amber-400" aria-hidden="true" />
              ) : (
                <Moon className="h-[18px] w-[18px] shrink-0 text-indigo-500" aria-hidden="true" />
              )}
              {!collapsed && (
                <span className="truncate">
                  {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
                </span>
              )}
            </button>

            {currentUser && (
              <button
                ref={notifBtnRef}
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                title={collapsed ? `Notifications (${unreadNotificationsCount})` : undefined}
                aria-expanded={notifOpen}
                className={navItemClass(notifOpen)}
              >
                <Bell className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                {!collapsed && <span className="truncate">Alerts</span>}
                {renderBadge(unreadNotificationsCount, 'rose')}
              </button>
            )}
          </div>
        </div>

        {/* Unclipped Slide-out Notification Panel */}
        <div ref={notifRef}>
          <AnimatePresence>
            {notifOpen && currentUser && (
              <motion.div
                initial={{ opacity: 0, x: -8, scale: 0.97 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: -6, scale: 0.97 }}
                transition={{ duration: 0.16 }}
                className={`fixed bottom-24 z-50 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900 ${
                  collapsed ? 'left-[88px]' : 'left-[248px]'
                }`}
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

        {/* Bottom Profile / Sign In Dock */}
        <div className="shrink-0 border-t border-slate-100 p-3 dark:border-slate-800/80">
          {!collapsed && showDemoTip && (
            <div className="mb-2.5 flex items-start justify-between gap-2 rounded-xl bg-indigo-50/80 px-3 py-2 text-[10px] leading-snug text-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-300">
              <span>
                <strong className="font-bold">Demo mode:</strong> saved locally in this browser.
              </span>
              <button
                type="button"
                onClick={() => setShowDemoTip(false)}
                aria-label="Dismiss demo notice"
                className="shrink-0 rounded p-0.5 hover:bg-indigo-100 dark:hover:bg-indigo-900"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          )}

          {currentUser ? (
            <div className={`flex items-center gap-2.5 rounded-xl bg-slate-50 p-2 dark:bg-slate-800/60 ${collapsed ? 'flex-col' : ''}`}>
              <button
                type="button"
                onClick={() => go('/dashboard')}
                title="Open Dashboard"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-blue-600 text-xs font-bold text-white"
              >
                {currentUser.displayName.charAt(0).toUpperCase()}
              </button>
              {!collapsed && (
                <button
                  type="button"
                  onClick={() => go('/dashboard')}
                  className="min-w-0 flex-1 text-left"
                >
                  <span className="block truncate text-xs font-bold text-slate-900 dark:text-white">
                    {currentUser.displayName}
                  </span>
                  <span className="block truncate text-[10px] capitalize text-slate-500 dark:text-slate-400">
                    {currentUser.role === 'admin' ? 'Moderator' : currentUser.role}
                  </span>
                </button>
              )}
              <button
                type="button"
                onClick={signOut}
                title="Sign Out"
                aria-label="Sign Out"
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white hover:text-rose-600 dark:hover:bg-slate-700 dark:hover:text-rose-400"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => go('/auth')}
              title={collapsed ? 'Sign In' : undefined}
              className={`flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 ${
                collapsed ? 'px-0' : 'px-3'
              }`}
            >
              <UserCircle2 className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
              {!collapsed && <span>Sign In</span>}
            </button>
          )}
        </div>
      </aside>

      {/* Compact Mobile Top Header (< md) */}
      <header className="no-print glass-nav sticky top-0 z-30 border-b border-slate-200/70 md:hidden dark:border-slate-800">
        <div className="flex h-14 items-center justify-between gap-2 px-4">
          <button
            type="button"
            onClick={() => go('/')}
            className="flex items-center gap-2"
            aria-label="CampusFind Home"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-blue-600 text-white">
              <Compass className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
            <span className="font-display text-base font-extrabold text-slate-900 dark:text-white">
              Campus<span className="text-indigo-600 dark:text-indigo-400">Find</span>
            </span>
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCommandPaletteOpen(true)}
              aria-label="Quick search"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
            >
              <Search className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-amber-300"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            {currentUser && (
              <button
                type="button"
                onClick={() => go('/dashboard?tab=notifications')}
                aria-label={`Notifications (${unreadNotificationsCount} unread)`}
                className="relative flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
              >
                <Bell className="h-4 w-4" />
                {unreadNotificationsCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 h-3.5 min-w-3.5 rounded-full bg-rose-600 px-1 text-[9px] font-bold leading-[14px] text-white">
                    {unreadNotificationsCount}
                  </span>
                )}
              </button>
            )}
          </div>
        </div>
      </header>
    </>
  );
}
