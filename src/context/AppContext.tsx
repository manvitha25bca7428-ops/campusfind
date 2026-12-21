import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  AppDataSnapshot,
  AppNotification,
  Claim,
  Listing,
  ListingFilters,
  ListingStatus,
  Report,
  ReportReason,
  SafeHandoffChecklist,
  ToastMessage,
  User,
  UserRole,
} from '../types';
import { buildSeedData } from '../data/seedData';
import { CAMPUS_ZONE_MAP } from '../data/constants';
import { hashDemoPassword } from '../utils/crypto';
import {
  ThemeMode,
  clearAppData,
  loadAppData,
  loadSessionUserId,
  loadTheme,
  saveAppData,
  saveSessionUserId,
  saveTheme,
} from '../utils/storage';
import { generateId, toPrivacySafeDisplayName } from '../utils/validation';
import { findPotentialMatches } from '../utils/matching';
import { triggerReturnConfetti } from '../utils/confetti';

export type RoutePath =
  | { page: 'home' }
  | { page: 'browse'; initialType?: 'all' | 'lost' | 'found'; initialCategory?: string; initialQuery?: string; initialView?: 'grid' | 'map' }
  | { page: 'detail'; id: string }
  | { page: 'create'; initialType?: 'lost' | 'found' }
  | { page: 'edit'; id: string }
  | { page: 'auth'; mode?: 'signin' | 'signup'; redirectTo?: string }
  | { page: 'dashboard'; tab?: 'listings' | 'incoming' | 'outgoing' | 'saved' | 'notifications' }
  | { page: 'admin' }
  | { page: 'safety'; section?: 'safety' | 'privacy' | 'contact' };

export const DEFAULT_FILTERS: ListingFilters = {
  query: '',
  type: 'all',
  category: 'all',
  location: 'all',
  status: 'all',
  dateRange: 'all',
  sort: 'newest',
};

function generateReturnCode(): string {
  return String(Math.floor(1000 + Math.random() * 9000));
}

function parseHash(): RoutePath {
  const raw = window.location.hash.replace(/^#\/?/, '');
  const [pathPart, queryPart] = raw.split('?');
  const segments = pathPart.split('/').filter(Boolean);
  const params = new URLSearchParams(queryPart || '');

  if (segments.length === 0) return { page: 'home' };
  const first = segments[0];

  if (first === 'browse') {
    const typeParam = params.get('type');
    const viewParam = params.get('view');
    return {
      page: 'browse',
      initialType: typeParam === 'lost' || typeParam === 'found' ? typeParam : 'all',
      initialCategory: params.get('category') || undefined,
      initialQuery: params.get('q') || undefined,
      initialView: viewParam === 'map' ? 'map' : 'grid',
    };
  }
  if (first === 'listing' && segments[1]) return { page: 'detail', id: segments[1] };
  if (first === 'create') {
    return { page: 'create', initialType: params.get('type') === 'found' ? 'found' : 'lost' };
  }
  if (first === 'edit' && segments[1]) return { page: 'edit', id: segments[1] };
  if (first === 'auth') {
    return {
      page: 'auth',
      mode: params.get('mode') === 'signup' ? 'signup' : 'signin',
      redirectTo: params.get('next') || undefined,
    };
  }
  if (first === 'dashboard') {
    const tab = params.get('tab');
    const validTab =
      tab === 'incoming' || tab === 'outgoing' || tab === 'saved' || tab === 'notifications'
        ? tab
        : 'listings';
    return { page: 'dashboard', tab: validTab };
  }
  if (first === 'admin') return { page: 'admin' };
  if (first === 'safety') return { page: 'safety', section: 'safety' };
  if (first === 'privacy') return { page: 'safety', section: 'privacy' };
  if (first === 'contact') return { page: 'safety', section: 'contact' };
  return { page: 'home' };
}

interface AuthResult {
  ok: boolean;
  error?: string;
}

interface AppContextValue {
  data: AppDataSnapshot;
  publicListings: Listing[];
  currentUser: User | null;
  route: RoutePath;
  navigate: (hashPath: string) => void;
  filters: ListingFilters;
  setFilters: React.Dispatch<React.SetStateAction<ListingFilters>>;
  resetFilters: () => void;
  toasts: ToastMessage[];
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
  // Theme & Command Palette
  theme: ThemeMode;
  toggleTheme: () => void;
  commandPaletteOpen: boolean;
  setCommandPaletteOpen: React.Dispatch<React.SetStateAction<boolean>>;
  // Notifications
  myNotifications: AppNotification[];
  unreadNotificationsCount: number;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  // Auth
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signUp: (name: string, email: string, password: string, role: 'student' | 'staff') => Promise<AuthResult>;
  quickDemoSignIn: (userId: string) => void;
  signOut: () => void;
  // Listings
  createListing: (
    input: Omit<
      Listing,
      | 'id'
      | 'createdAt'
      | 'updatedAt'
      | 'ownerId'
      | 'ownerDisplayName'
      | 'ownerRole'
      | 'ownerVerified'
      | 'views'
      | 'flaggedCount'
      | 'status'
    >
  ) => Listing | null;
  updateListing: (id: string, patch: Partial<Listing>) => boolean;
  updateListingStatus: (id: string, status: ListingStatus) => boolean;
  deleteListing: (id: string) => boolean;
  restoreListing: (id: string) => boolean;
  incrementListingViews: (id: string) => void;
  // Bookmarks
  toggleBookmark: (listingId: string) => void;
  isBookmarked: (listingId: string) => boolean;
  // Claims
  submitClaim: (
    listingId: string,
    payload: { message: string; verificationAnswer: string; secondaryAnswer?: string }
  ) => Claim | null;
  respondToClaim: (claimId: string, decision: 'Accepted' | 'Declined', ownerNote?: string) => boolean;
  withdrawClaim: (claimId: string) => boolean;
  updateClaimChecklist: (claimId: string, patch: Partial<SafeHandoffChecklist>) => boolean;
  confirmReturnCode: (claimId: string, code: string) => { ok: boolean; error?: string };
  // Reports / Admin
  submitReport: (listingId: string, reason: ReportReason, details: string) => Report | null;
  resolveReport: (
    reportId: string,
    action: 'Dismissed' | 'Listing Closed' | 'Listing Removed',
    moderatorNote: string
  ) => boolean;
  // Utility
  resetDemoData: () => void;
  unreadIncomingClaimsCount: number;
  openReportsCount: number;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AppDataSnapshot>(() => {
    const existing = loadAppData();
    if (existing) return existing;
    const seeded = buildSeedData();
    saveAppData(seeded);
    return seeded;
  });

  const [sessionUserId, setSessionUserId] = useState<string | null>(() => loadSessionUserId());
  const [route, setRoute] = useState<RoutePath>(() => parseHash());
  const [filters, setFilters] = useState<ListingFilters>(DEFAULT_FILTERS);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveTheme(theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  // Global Cmd/Ctrl + K quick search shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Upgrade demo password hashes cleanly on mount using Web Crypto SHA-256
  useEffect(() => {
    let active = true;
    hashDemoPassword('campus-demo').then((hash) => {
      if (!active) return;
      setData((prev) => {
        const needsUpdate = prev.users.some(
          (u) => u.isDemo && u.passwordHash === 'demo_account_use_quick_login'
        );
        if (!needsUpdate) return prev;
        return {
          ...prev,
          users: prev.users.map((u) =>
            u.isDemo && u.passwordHash === 'demo_account_use_quick_login'
              ? { ...u, passwordHash: hash }
              : u
          ),
        };
      });
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    saveAppData(data);
  }, [data]);

  useEffect(() => {
    saveSessionUserId(sessionUserId);
  }, [sessionUserId]);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHash());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const currentUser = useMemo(
    () => data.users.find((u) => u.id === sessionUserId) ?? null,
    [data.users, sessionUserId]
  );

  const publicListings = useMemo(
    () => data.listings.filter((l) => !l.isRemoved),
    [data.listings]
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = generateId('tst');
    setToasts((prev) => [...prev.slice(-2), { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const navigate = useCallback((hashPath: string) => {
    const clean = hashPath.startsWith('#')
      ? hashPath
      : `#${hashPath.startsWith('/') ? '' : '/'}${hashPath}`;
    if (window.location.hash === clean) {
      setRoute(parseHash());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.location.hash = clean;
    }
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  // Notifications
  const myNotifications = useMemo(() => {
    if (!currentUser) return [];
    return (data.notifications || [])
      .filter((n) => n.userId === currentUser.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [currentUser, data.notifications]);

  const unreadNotificationsCount = useMemo(
    () => myNotifications.filter((n) => !n.read).length,
    [myNotifications]
  );

  const markNotificationRead = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      notifications: (prev.notifications || []).map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    if (!currentUser) return;
    setData((prev) => ({
      ...prev,
      notifications: (prev.notifications || []).map((n) =>
        n.userId === currentUser.id ? { ...n, read: true } : n
      ),
    }));
    pushToast({ type: 'info', title: 'All notifications marked read' });
  }, [currentUser, pushToast]);

  // Auth methods
  const signIn = useCallback(
    async (email: string, password: string): Promise<AuthResult> => {
      const normalized = email.trim().toLowerCase();
      const user = data.users.find((u) => u.email.toLowerCase() === normalized);
      if (!user) {
        return {
          ok: false,
          error: 'No account found with that email. Try a demo account or create a new one.',
        };
      }
      const hashed = await hashDemoPassword(password);
      if (user.passwordHash !== hashed) {
        return {
          ok: false,
          error: user.isDemo
            ? 'Incorrect password. For demo accounts, use "campus-demo" or Quick Sign In.'
            : 'Incorrect password. Please try again.',
        };
      }
      setSessionUserId(user.id);
      pushToast({
        type: 'success',
        title: `Welcome back, ${user.displayName}`,
        description: `Signed in as ${user.role === 'admin' ? 'Campus Moderator' : user.role}.`,
      });
      return { ok: true };
    },
    [data.users, pushToast]
  );

  const signUp = useCallback(
    async (
      name: string,
      email: string,
      password: string,
      role: 'student' | 'staff'
    ): Promise<AuthResult> => {
      const normalized = email.trim().toLowerCase();
      if (data.users.some((u) => u.email.toLowerCase() === normalized)) {
        return { ok: false, error: 'An account with this email already exists in this browser.' };
      }
      const passwordHash = await hashDemoPassword(password);
      const newUser: User = {
        id: generateId('usr'),
        name: name.trim(),
        displayName: toPrivacySafeDisplayName(name),
        email: normalized,
        passwordHash,
        role: role as UserRole,
        joinedAt: new Date().toISOString(),
        verifiedCampusMember: false,
        isDemo: false,
      };
      setData((prev) => ({ ...prev, users: [...prev.users, newUser] }));
      setSessionUserId(newUser.id);
      pushToast({
        type: 'success',
        title: 'Demo account created',
        description: `Your public display name is "${newUser.displayName}" to protect your privacy.`,
      });
      return { ok: true };
    },
    [data.users, pushToast]
  );

  const quickDemoSignIn = useCallback(
    (userId: string) => {
      const target = data.users.find((u) => u.id === userId);
      if (!target) return;
      setSessionUserId(target.id);
      pushToast({
        type: 'success',
        title: `Signed in as ${target.displayName}`,
        description:
          target.role === 'admin'
            ? 'Moderator panel unlocked.'
            : `Active demo role: ${target.role}.`,
      });
    },
    [data.users, pushToast]
  );

  const signOut = useCallback(() => {
    setSessionUserId(null);
    pushToast({
      type: 'info',
      title: 'Signed out',
      description: 'Your demo data remains stored in this browser.',
    });
    navigate('/');
  }, [navigate, pushToast]);

  // Listings CRUD
  const createListing = useCallback(
    (
      input: Omit<
        Listing,
        | 'id'
        | 'createdAt'
        | 'updatedAt'
        | 'ownerId'
        | 'ownerDisplayName'
        | 'ownerRole'
        | 'ownerVerified'
        | 'views'
        | 'flaggedCount'
        | 'status'
      >
    ): Listing | null => {
      if (!currentUser) {
        pushToast({
          type: 'warning',
          title: 'Sign in required',
          description: 'Please sign in to post a lost or found item.',
        });
        return null;
      }
      const now = new Date().toISOString();
      const created: Listing = {
        ...input,
        id: generateId('lst'),
        createdAt: now,
        updatedAt: now,
        status: 'Open',
        ownerId: currentUser.id,
        ownerDisplayName: currentUser.displayName,
        ownerRole: currentUser.role,
        ownerVerified: currentUser.verifiedCampusMember,
        views: 1,
        flaggedCount: 0,
      };

      // Generate potential match notifications for owners of similar opposite-type items
      const matches = findPotentialMatches(created, data.listings, 2);
      const matchNotifications: AppNotification[] = matches
        .filter((m) => m.listing.ownerId !== currentUser.id)
        .map((m) => ({
          id: generateId('ntf'),
          userId: m.listing.ownerId,
          kind: 'potential_match',
          title: `${m.label} posted on CampusFind!`,
          body: `"${created.title}" may match your listing "${m.listing.title}".`,
          link: `/listing/${created.id}`,
          read: false,
          createdAt: now,
        }));

      setData((prev) => ({
        ...prev,
        listings: [created, ...prev.listings],
        notifications: [...matchNotifications, ...(prev.notifications || [])],
      }));

      pushToast({
        type: 'success',
        title: created.type === 'found' ? 'Found item posted!' : 'Lost item reported!',
        description:
          matches.length > 0
            ? `We found ${matches.length} potential match${matches.length > 1 ? 'es' : ''}—check the detail page!`
            : 'Your private identifying details remain hidden from public view.',
      });
      return created;
    },
    [currentUser, data.listings, pushToast]
  );

  const updateListing = useCallback(
    (id: string, patch: Partial<Listing>): boolean => {
      if (!currentUser) return false;
      let updated = false;
      setData((prev) => ({
        ...prev,
        listings: prev.listings.map((item) => {
          if (item.id !== id) return item;
          if (item.ownerId !== currentUser.id && currentUser.role !== 'admin') return item;
          updated = true;
          return { ...item, ...patch, updatedAt: new Date().toISOString() };
        }),
      }));
      if (updated) pushToast({ type: 'success', title: 'Listing updated' });
      return updated;
    },
    [currentUser, pushToast]
  );

  const updateListingStatus = useCallback(
    (id: string, status: ListingStatus): boolean => {
      if (!currentUser) return false;
      let updated = false;
      const now = new Date().toISOString();

      setData((prev) => {
        const target = prev.listings.find((l) => l.id === id);
        if (!target || (target.ownerId !== currentUser.id && currentUser.role !== 'admin')) {
          return prev;
        }
        updated = true;

        const nextNotifications = [...(prev.notifications || [])];
        if (status === 'Returned' && target.status !== 'Returned') {
          const acceptedClaim = prev.claims.find(
            (c) => c.listingId === id && c.status === 'Accepted'
          );
          if (acceptedClaim) {
            nextNotifications.unshift({
              id: generateId('ntf'),
              userId: acceptedClaim.claimantId,
              kind: 'item_returned',
              title: 'Item safely returned!',
              body: `"${target.title}" has been marked Returned. Glad you reunited!`,
              link: `/listing/${target.id}`,
              read: false,
              createdAt: now,
            });
          }
        }

        return {
          ...prev,
          listings: prev.listings.map((item) =>
            item.id === id
              ? {
                  ...item,
                  status,
                  returnedAt: status === 'Returned' ? item.returnedAt || now : item.returnedAt,
                  updatedAt: now,
                }
              : item
          ),
          notifications: nextNotifications,
        };
      });

      if (updated) {
        if (status === 'Returned') {
          triggerReturnConfetti();
          pushToast({
            type: 'success',
            title: 'Marked as Returned!',
            description: 'Awesome—another campus item reunited safely.',
          });
        } else {
          pushToast({
            type: 'success',
            title: `Marked as ${status}`,
            description: `Listing status updated to ${status}.`,
          });
        }
      }
      return updated;
    },
    [currentUser, pushToast]
  );

  const deleteListing = useCallback(
    (id: string): boolean => {
      if (!currentUser) return false;
      const target = data.listings.find((l) => l.id === id);
      if (!target) return false;
      if (target.ownerId !== currentUser.id && currentUser.role !== 'admin') return false;

      if (currentUser.role === 'admin' && target.ownerId !== currentUser.id) {
        // Soft delete for admins so it can be restored
        const now = new Date().toISOString();
        setData((prev) => ({
          ...prev,
          listings: prev.listings.map((l) =>
            l.id === id
              ? { ...l, isRemoved: true, removedAt: now, removedReason: 'Removed by moderator' }
              : l
          ),
        }));
      } else {
        setData((prev) => ({
          ...prev,
          listings: prev.listings.filter((l) => l.id !== id),
          claims: prev.claims.filter((c) => c.listingId !== id),
        }));
      }

      pushToast({
        type: 'info',
        title: 'Listing removed',
        description: `"${target.title}" has been removed.`,
      });
      return true;
    },
    [currentUser, data.listings, pushToast]
  );

  const restoreListing = useCallback(
    (id: string): boolean => {
      if (!currentUser || currentUser.role !== 'admin') return false;
      const target = data.listings.find((l) => l.id === id);
      if (!target) return false;
      const now = new Date().toISOString();

      setData((prev) => ({
        ...prev,
        listings: prev.listings.map((l) =>
          l.id === id
            ? { ...l, isRemoved: false, removedAt: undefined, removedReason: undefined, updatedAt: now }
            : l
        ),
        reports: prev.reports.map((r) =>
          r.listingId === id && r.status === 'Listing Removed'
            ? {
                ...r,
                status: 'Restored',
                resolvedAt: now,
                resolvedBy: currentUser.displayName,
                moderatorNote: 'Listing restored by moderator.',
              }
            : r
        ),
      }));

      pushToast({
        type: 'success',
        title: 'Listing restored',
        description: `"${target.title}" is visible again on CampusFind.`,
      });
      return true;
    },
    [currentUser, data.listings, pushToast]
  );

  const incrementListingViews = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      listings: prev.listings.map((item) =>
        item.id === id ? { ...item, views: item.views + 1 } : item
      ),
    }));
  }, []);

  // Bookmarks
  const toggleBookmark = useCallback(
    (listingId: string) => {
      if (!currentUser) {
        pushToast({
          type: 'warning',
          title: 'Sign in to watch listings',
          description: 'Bookmark items so you can check back on them quickly.',
        });
        navigate('/auth');
        return;
      }
      setData((prev) => {
        const current = prev.bookmarksByUser[currentUser.id] || [];
        const exists = current.includes(listingId);
        const next = exists ? current.filter((id) => id !== listingId) : [listingId, ...current];
        pushToast({
          type: 'info',
          title: exists ? 'Removed from watched items' : 'Saved to dashboard',
        });
        return {
          ...prev,
          bookmarksByUser: { ...prev.bookmarksByUser, [currentUser.id]: next },
        };
      });
    },
    [currentUser, navigate, pushToast]
  );

  const isBookmarked = useCallback(
    (listingId: string) => {
      if (!currentUser) return false;
      return (data.bookmarksByUser[currentUser.id] || []).includes(listingId);
    },
    [currentUser, data.bookmarksByUser]
  );

  // Claims
  const submitClaim = useCallback(
    (
      listingId: string,
      payload: { message: string; verificationAnswer: string; secondaryAnswer?: string }
    ): Claim | null => {
      if (!currentUser) {
        pushToast({ type: 'warning', title: 'Please sign in to submit a claim' });
        return null;
      }
      const listing = data.listings.find((l) => l.id === listingId && !l.isRemoved);
      if (!listing) return null;
      if (listing.ownerId === currentUser.id) {
        pushToast({ type: 'error', title: 'You cannot claim your own listing' });
        return null;
      }
      const duplicate = data.claims.find(
        (c) =>
          c.listingId === listingId &&
          c.claimantId === currentUser.id &&
          (c.status === 'Pending' || c.status === 'Accepted')
      );
      if (duplicate) {
        pushToast({
          type: 'warning',
          title: 'Active claim already exists',
          description: 'Check your dashboard to track this claim.',
        });
        return null;
      }

      const now = new Date().toISOString();
      const nearestDesk =
        CAMPUS_ZONE_MAP[listing.locationZone]?.nearestSafeDesk ||
        'Campus Security Main Desk (24/7 · North Gate)';
      const claim: Claim = {
        id: generateId('clm'),
        listingId,
        claimantId: currentUser.id,
        claimantDisplayName: currentUser.displayName,
        claimantRole: currentUser.role,
        message: payload.message.trim(),
        verificationAnswer: payload.verificationAnswer.trim(),
        secondaryAnswer: payload.secondaryAnswer?.trim() || undefined,
        status: 'Pending',
        createdAt: now,
        updatedAt: now,
        checklist: {
          meetupDesk: nearestDesk,
          daytimeConfirmed: false,
          idReady: false,
          itemInspected: false,
          handoffComplete: false,
          codeConfirmed: false,
          scheduledNote: '',
        },
      };

      const ownerNotif: AppNotification = {
        id: generateId('ntf'),
        userId: listing.ownerId,
        kind: 'claim_received',
        title: 'New private claim received',
        body: `${currentUser.displayName} submitted a verification claim for "${listing.title}".`,
        link: '/dashboard?tab=incoming',
        read: false,
        createdAt: now,
      };

      setData((prev) => ({
        ...prev,
        claims: [claim, ...prev.claims],
        notifications: [ownerNotif, ...(prev.notifications || [])],
        listings: prev.listings.map((l) =>
          l.id === listingId && l.status === 'Open'
            ? { ...l, status: 'Claim Pending', updatedAt: now }
            : l
        ),
      }));

      pushToast({
        type: 'success',
        title: 'Private claim sent',
        description: 'Only you and the listing owner can view your verification answers.',
      });
      return claim;
    },
    [currentUser, data.claims, data.listings, pushToast]
  );

  const respondToClaim = useCallback(
    (claimId: string, decision: 'Accepted' | 'Declined', ownerNote?: string): boolean => {
      if (!currentUser) return false;
      const claim = data.claims.find((c) => c.id === claimId);
      if (!claim) return false;
      const listing = data.listings.find((l) => l.id === claim.listingId);
      if (!listing || (listing.ownerId !== currentUser.id && currentUser.role !== 'admin')) {
        return false;
      }
      const now = new Date().toISOString();
      const returnCode = decision === 'Accepted' ? generateReturnCode() : undefined;

      setData((prev) => {
        const nextClaims = prev.claims.map((c) => {
          if (c.id === claimId) {
            return {
              ...c,
              status: decision,
              returnCode: returnCode ?? c.returnCode,
              ownerNote: ownerNote?.trim() || c.ownerNote,
              updatedAt: now,
            };
          }
          if (
            decision === 'Accepted' &&
            c.listingId === claim.listingId &&
            c.id !== claimId &&
            c.status === 'Pending'
          ) {
            return {
              ...c,
              status: 'Declined' as const,
              ownerNote: 'Another claim was verified and accepted for this listing.',
              updatedAt: now,
            };
          }
          return c;
        });

        const hasOtherPending = nextClaims.some(
          (c) => c.listingId === claim.listingId && (c.status === 'Pending' || c.status === 'Accepted')
        );

        const nextListings = prev.listings.map((l) => {
          if (l.id !== claim.listingId) return l;
          if (decision === 'Accepted') return { ...l, status: 'Claim Pending' as const, updatedAt: now };
          if (!hasOtherPending && l.status === 'Claim Pending') {
            return { ...l, status: 'Open' as const, updatedAt: now };
          }
          return l;
        });

        const claimantNotif: AppNotification = {
          id: generateId('ntf'),
          userId: claim.claimantId,
          kind: decision === 'Accepted' ? 'claim_accepted' : 'claim_declined',
          title:
            decision === 'Accepted'
              ? 'Claim accepted! 4-digit return code ready'
              : 'Update on your claim',
          body:
            decision === 'Accepted'
              ? `Your claim for "${listing.title}" was accepted. Code: ${returnCode}. Review the safe desk checklist.`
              : `Your claim for "${listing.title}" was declined by the owner.`,
          link: '/dashboard?tab=outgoing',
          read: false,
          createdAt: now,
        };

        return {
          ...prev,
          claims: nextClaims,
          listings: nextListings,
          notifications: [claimantNotif, ...(prev.notifications || [])],
        };
      });

      pushToast({
        type: decision === 'Accepted' ? 'success' : 'info',
        title: decision === 'Accepted' ? `Claim accepted! Code: ${returnCode}` : 'Claim declined',
        description:
          decision === 'Accepted'
            ? 'Safe return handoff checklist & 4-digit code are unlocked for both users.'
            : 'The listing remains available if no other active claims exist.',
      });
      return true;
    },
    [currentUser, data.claims, data.listings, pushToast]
  );

  const withdrawClaim = useCallback(
    (claimId: string): boolean => {
      if (!currentUser) return false;
      const claim = data.claims.find((c) => c.id === claimId);
      if (!claim || claim.claimantId !== currentUser.id) return false;
      const now = new Date().toISOString();

      setData((prev) => {
        const nextClaims = prev.claims.map((c) =>
          c.id === claimId ? { ...c, status: 'Withdrawn' as const, updatedAt: now } : c
        );
        const stillHasActive = nextClaims.some(
          (c) => c.listingId === claim.listingId && (c.status === 'Pending' || c.status === 'Accepted')
        );
        return {
          ...prev,
          claims: nextClaims,
          listings: prev.listings.map((l) =>
            l.id === claim.listingId && !stillHasActive && l.status === 'Claim Pending'
              ? { ...l, status: 'Open' as const, updatedAt: now }
              : l
          ),
        };
      });

      pushToast({ type: 'info', title: 'Claim withdrawn' });
      return true;
    },
    [currentUser, data.claims, pushToast]
  );

  const updateClaimChecklist = useCallback(
    (claimId: string, patch: Partial<SafeHandoffChecklist>): boolean => {
      if (!currentUser) return false;
      const claim = data.claims.find((c) => c.id === claimId);
      if (!claim) return false;
      const listing = data.listings.find((l) => l.id === claim.listingId);
      if (
        claim.claimantId !== currentUser.id &&
        listing?.ownerId !== currentUser.id &&
        currentUser.role !== 'admin'
      ) {
        return false;
      }

      setData((prev) => ({
        ...prev,
        claims: prev.claims.map((c) =>
          c.id === claimId
            ? {
                ...c,
                updatedAt: new Date().toISOString(),
                checklist: { ...c.checklist, ...patch },
              }
            : c
        ),
      }));
      return true;
    },
    [currentUser, data.claims, data.listings]
  );

  const confirmReturnCode = useCallback(
    (claimId: string, code: string): { ok: boolean; error?: string } => {
      const claim = data.claims.find((c) => c.id === claimId);
      if (!claim || !claim.returnCode) {
        return { ok: false, error: 'Return code is not available for this claim.' };
      }
      if (code.trim() !== claim.returnCode) {
        return { ok: false, error: 'Code does not match. Confirm the 4-digit code with the other person.' };
      }
      const now = new Date().toISOString();
      setData((prev) => ({
        ...prev,
        claims: prev.claims.map((c) =>
          c.id === claimId
            ? {
                ...c,
                updatedAt: now,
                checklist: {
                  ...c.checklist,
                  codeConfirmed: true,
                  handoffComplete: true,
                },
              }
            : c
        ),
        listings: prev.listings.map((l) =>
          l.id === claim.listingId
            ? { ...l, status: 'Returned', returnedAt: l.returnedAt || now, updatedAt: now }
            : l
        ),
      }));
      triggerReturnConfetti();
      pushToast({
        type: 'success',
        title: 'Return code verified!',
        description: 'Awesome—this item is now officially marked Returned.',
      });
      return { ok: true };
    },
    [data.claims, pushToast]
  );

  // Reports / Admin Moderation
  const submitReport = useCallback(
    (listingId: string, reason: ReportReason, details: string): Report | null => {
      const listing = data.listings.find((l) => l.id === listingId);
      if (!listing) return null;
      const now = new Date().toISOString();

      const report: Report = {
        id: generateId('rep'),
        listingId,
        listingTitleSnapshot: listing.title,
        listingTypeSnapshot: listing.type,
        reporterId: currentUser?.id ?? 'guest',
        reporterDisplayName: currentUser?.displayName ?? 'Anonymous Campus Visitor',
        reason,
        details: details.trim(),
        status: 'Open',
        createdAt: now,
      };

      const adminNotifs: AppNotification[] = data.users
        .filter((u) => u.role === 'admin')
        .map((admin) => ({
          id: generateId('ntf'),
          userId: admin.id,
          kind: 'moderation',
          title: 'New listing report received',
          body: `"${listing.title}" was flagged (${reason}).`,
          link: '/admin',
          read: false,
          createdAt: now,
        }));

      setData((prev) => ({
        ...prev,
        reports: [report, ...prev.reports],
        notifications: [...adminNotifs, ...(prev.notifications || [])],
        listings: prev.listings.map((l) =>
          l.id === listingId ? { ...l, flaggedCount: l.flaggedCount + 1 } : l
        ),
      }));

      pushToast({
        type: 'success',
        title: 'Report sent to moderators',
        description: 'Thank you for helping keep CampusFind safe and trustworthy.',
      });
      return report;
    },
    [currentUser, data.listings, data.users, pushToast]
  );

  const resolveReport = useCallback(
    (
      reportId: string,
      action: 'Dismissed' | 'Listing Closed' | 'Listing Removed',
      moderatorNote: string
    ): boolean => {
      if (!currentUser || currentUser.role !== 'admin') {
        pushToast({ type: 'error', title: 'Moderator permission required' });
        return false;
      }
      const target = data.reports.find((r) => r.id === reportId);
      if (!target) return false;
      const now = new Date().toISOString();

      setData((prev) => {
        const nextReports = prev.reports.map((r) => {
          if (
            r.id === reportId ||
            (action === 'Listing Removed' && r.listingId === target.listingId && r.status === 'Open')
          ) {
            return {
              ...r,
              status: action,
              resolvedAt: now,
              resolvedBy: currentUser.displayName,
              moderatorNote: moderatorNote.trim() || undefined,
            };
          }
          return r;
        });

        let nextListings = prev.listings;
        if (action === 'Listing Closed') {
          nextListings = prev.listings.map((l) =>
            l.id === target.listingId ? { ...l, status: 'Closed' as const, updatedAt: now } : l
          );
        } else if (action === 'Listing Removed') {
          // Soft-remove so moderators can restore anytime
          nextListings = prev.listings.map((l) =>
            l.id === target.listingId
              ? {
                  ...l,
                  isRemoved: true,
                  removedAt: now,
                  removedReason: moderatorNote.trim() || 'Removed after flagged report review',
                }
              : l
          );
        }

        return { ...prev, reports: nextReports, listings: nextListings };
      });

      pushToast({
        type: action === 'Listing Removed' ? 'warning' : 'success',
        title: `Moderation action: ${action}`,
        description:
          action === 'Listing Removed'
            ? 'You can restore this post anytime from the Removed tab.'
            : 'Queue record updated.',
      });
      return true;
    },
    [currentUser, data.reports, pushToast]
  );

  const resetDemoData = useCallback(() => {
    clearAppData();
    const seeded = buildSeedData();
    setData(seeded);
    setSessionUserId(null);
    setFilters(DEFAULT_FILTERS);
    pushToast({
      type: 'info',
      title: 'Demo data reset',
      description: 'Restored original sample listings, claims, notifications, and reports.',
    });
    navigate('/');
  }, [navigate, pushToast]);

  const unreadIncomingClaimsCount = useMemo(() => {
    if (!currentUser) return 0;
    const myListingIds = new Set(
      publicListings.filter((l) => l.ownerId === currentUser.id).map((l) => l.id)
    );
    return data.claims.filter((c) => myListingIds.has(c.listingId) && c.status === 'Pending').length;
  }, [currentUser, data.claims, publicListings]);

  const openReportsCount = useMemo(
    () => data.reports.filter((r) => r.status === 'Open').length,
    [data.reports]
  );

  const value: AppContextValue = {
    data,
    publicListings,
    currentUser,
    route,
    navigate,
    filters,
    setFilters,
    resetFilters,
    toasts,
    pushToast,
    dismissToast,
    theme,
    toggleTheme,
    commandPaletteOpen,
    setCommandPaletteOpen,
    myNotifications,
    unreadNotificationsCount,
    markNotificationRead,
    markAllNotificationsRead,
    signIn,
    signUp,
    quickDemoSignIn,
    signOut,
    createListing,
    updateListing,
    updateListingStatus,
    deleteListing,
    restoreListing,
    incrementListingViews,
    toggleBookmark,
    isBookmarked,
    submitClaim,
    respondToClaim,
    withdrawClaim,
    updateClaimChecklist,
    confirmReturnCode,
    submitReport,
    resolveReport,
    resetDemoData,
    unreadIncomingClaimsCount,
    openReportsCount,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
