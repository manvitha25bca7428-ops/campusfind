import { AppDataSnapshot } from '../types';

/**
 * Storage adapter isolating localStorage access so CampusFind can cleanly swap
 * to a real backend API (REST / GraphQL / Supabase / Firebase) later.
 */
const DATA_KEY = 'campusfind_data_v2';
const SESSION_KEY = 'campusfind_session_user_id_v2';
const THEME_KEY = 'campusfind_theme_v1';
export const CURRENT_SCHEMA_VERSION = 2;

export function loadAppData(): AppDataSnapshot | null {
  try {
    const raw = window.localStorage.getItem(DATA_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AppDataSnapshot;
    if (!parsed || parsed.version !== CURRENT_SCHEMA_VERSION) return null;
    if (!Array.isArray(parsed.listings) || !Array.isArray(parsed.users)) return null;
    if (!Array.isArray(parsed.notifications)) parsed.notifications = [];
    return parsed;
  } catch {
    return null;
  }
}

export function saveAppData(snapshot: AppDataSnapshot): boolean {
  try {
    window.localStorage.setItem(DATA_KEY, JSON.stringify(snapshot));
    return true;
  } catch {
    return false;
  }
}

export function clearAppData(): void {
  try {
    window.localStorage.removeItem(DATA_KEY);
    window.localStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore storage errors
  }
}

export function loadSessionUserId(): string | null {
  try {
    return window.localStorage.getItem(SESSION_KEY);
  } catch {
    return null;
  }
}

export function saveSessionUserId(userId: string | null): void {
  try {
    if (userId) {
      window.localStorage.setItem(SESSION_KEY, userId);
    } else {
      window.localStorage.removeItem(SESSION_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

export type ThemeMode = 'light' | 'dark';

export function loadTheme(): ThemeMode {
  try {
    const saved = window.localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // ignore
  }
  return 'light';
}

export function saveTheme(theme: ThemeMode): void {
  try {
    window.localStorage.setItem(THEME_KEY, theme);
  } catch {
    // ignore
  }
}
