'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Loader2, ShieldAlert } from 'lucide-react';
import { getSupabase, supabaseConfigured, sessionExpired, clearLoginMarker } from '@/lib/supabase';

/**
 * Client-side login gate for the static GitHub Pages build.
 * Shows a loader, then renders the page only when a Supabase session exists.
 * Without a session the visitor is sent to /login?next=...
 */
export default function AuthGate({ next, children }: { next?: string; children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    if (!supabaseConfigured) {
      setStatus('error');
      return undefined;
    }
    const sb = getSupabase();
    let active = true;
    const target = next || (pathname && pathname !== '/' ? pathname.replace(/\/+$/, '') : '/');
    const toLogin = () => router.replace(`/login?next=${encodeURIComponent(target || '/')}`);

    (async () => {
      try {
        const { data } = await sb.auth.getSession();
        if (!active) return;
        if (!data.session) {
          toLogin();
          return;
        }
        if (sessionExpired()) {
          await sb.auth.signOut();
          clearLoginMarker();
          if (active) toLogin();
          return;
        }
        setStatus('ready');
      } catch {
        if (active) toLogin();
      }
    })();

    const { data: sub } = sb.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      if (!session) toLogin();
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [next, pathname, router]);

  if (status === 'ready') return <>{children}</>;
  if (status === 'error') {
    return (
      <div className="portal-loading" role="alert">
        <ShieldAlert size={22} aria-hidden="true" />
        <span>Login is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, then rebuild.</span>
      </div>
    );
  }
  return (
    <div className="portal-loading" role="status" aria-live="polite">
      <Loader2 size={22} className="spin" aria-hidden="true" />
      <span>Checking your session…</span>
    </div>
  );
}
