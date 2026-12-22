import { Home, MapPin, Plus, Search, User } from 'lucide-react';
import { useApp } from '../../context/AppContext';

/**
 * Thumb-friendly mobile bottom navigation bar so students walking across campus
 * can search, open the map, post an item, or check claims in one tap.
 */
export function MobileBottomNav() {
  const { route, navigate, currentUser } = useApp();

  const itemClass = (active: boolean) =>
    `flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-[10px] font-semibold transition ${
      active
        ? 'text-indigo-600 dark:text-indigo-400'
        : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
    }`;

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="no-print glass-nav fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200/80 pb-[env(safe-area-inset-bottom)] md:hidden dark:border-slate-800"
    >
      <div className="mx-auto flex h-16 max-w-md items-center justify-around px-2">
        <button type="button" onClick={() => navigate('/')} className={itemClass(route.page === 'home')}>
          <Home className="h-5 w-5" aria-hidden="true" />
          Home
        </button>
        <button
          type="button"
          onClick={() => navigate('/browse')}
          className={itemClass(route.page === 'browse' && route.initialView !== 'map')}
        >
          <Search className="h-5 w-5" aria-hidden="true" />
          Browse
        </button>
        <button
          type="button"
          onClick={() => navigate('/create?type=lost')}
          aria-label="Post a lost or found item"
          className="flex flex-col items-center justify-center -mt-4"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-600 text-white shadow-lg shadow-indigo-500/35 ring-4 ring-white transition active:scale-95 dark:ring-slate-950">
            <Plus className="h-6 w-6" aria-hidden="true" />
          </span>
          <span className="mt-0.5 text-[10px] font-bold text-indigo-600 dark:text-indigo-400">
            Post
          </span>
        </button>
        <button
          type="button"
          onClick={() => navigate('/browse?view=map')}
          className={itemClass(route.page === 'browse' && route.initialView === 'map')}
        >
          <MapPin className="h-5 w-5" aria-hidden="true" />
          Map
        </button>
        <button
          type="button"
          onClick={() => navigate(currentUser ? '/dashboard' : '/auth')}
          className={itemClass(route.page === 'dashboard' || route.page === 'auth')}
        >
          <User className="h-5 w-5" aria-hidden="true" />
          {currentUser ? 'Account' : 'Sign In'}
        </button>
      </div>
    </nav>
  );
}
