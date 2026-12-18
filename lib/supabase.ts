import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { BASE_PATH } from '@/lib/assets';

const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim();
/** Publishable (anon) key only. RLS protects every table. Never use the secret/service-role key here. */
const SUPABASE_PUBLISHABLE_KEY = (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || '').trim();

export const supabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY);

const REMEMBER_KEY = 'hexa-remember';
const LOGIN_AT_KEY = 'hexa-login-at';
const REMEMBER_DAYS = 30;
const SHORT_DAYS = 7;

let client: SupabaseClient | null = null;

/** Browser Supabase client. Sessions persist in localStorage and refresh automatically. */
export function getSupabase(): SupabaseClient {
  if (!supabaseConfigured) {
    throw new Error('Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, then rebuild.');
  }
  if (!client) {
    client = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
        flowType: 'pkce',
        storageKey: 'hexa-auth',
      },
    });
  }
  return client;
}

/** Absolute URL on the deployed site, including the GitHub Pages base path. */
export function appUrl(path = '/'): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  if (typeof window === 'undefined') return `${BASE_PATH}${clean}`;
  return `${window.location.origin}${BASE_PATH}${clean}`;
}

export function setRememberPreference(remember: boolean): void {
  try {
    window.localStorage.setItem(REMEMBER_KEY, remember ? '1' : '0');
  } catch {
    /* storage unavailable */
  }
}

export function markLoginTime(): void {
  try {
    window.localStorage.setItem(LOGIN_AT_KEY, String(Date.now()));
  } catch {
    /* storage unavailable */
  }
}

export function clearLoginMarker(): void {
  try {
    window.localStorage.removeItem(LOGIN_AT_KEY);
  } catch {
    /* storage unavailable */
  }
}

/** "Remember me" gives 30 days; without it the local session expires after 7 days. */
export function sessionExpired(): boolean {
  try {
    const at = Number(window.localStorage.getItem(LOGIN_AT_KEY) || 0);
    if (!at) return false;
    const remember = window.localStorage.getItem(REMEMBER_KEY) === '1';
    const days = remember ? REMEMBER_DAYS : SHORT_DAYS;
    return Date.now() - at > days * 24 * 60 * 60 * 1000;
  } catch {
    return false;
  }
}
