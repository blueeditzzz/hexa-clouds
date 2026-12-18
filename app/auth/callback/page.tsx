'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Loader2, ShieldAlert } from 'lucide-react';
import { clearLoginMarker, getSupabase, markLoginTime, supabaseConfigured } from '@/lib/supabase';

/**
 * Handles Supabase email links (signup confirmation, email change, password recovery).
 * Supabase redirects here with ?code=... (PKCE). We exchange it for a session,
 * then send the visitor to the right page. Expired or broken links go back to
 * the login or forgot-password page with a clear message.
 */
export default function AuthCallbackPage() {
  const router = useRouter();
  const ran = useRef(false);
  const [message, setMessage] = useState('Confirming your email link…');
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;

    if (!supabaseConfigured) {
      setFailed(true);
      setMessage('Login is not configured on this site yet. Add the Supabase URL and publishable key, then rebuild.');
      return;
    }

    const run = async () => {
      const sb = getSupabase();
      const search = new URLSearchParams(window.location.search);
      const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
      const errorCode = search.get('error_code') || hash.get('error_code') || search.get('error') || hash.get('error');
      const errorDescription = search.get('error_description') || hash.get('error_description') || '';
      const nextParam = search.get('next') || '';
      const isRecovery = nextParam === '/reset-password' || hash.get('type') === 'recovery';

      if (errorCode) {
        const expired = /expired|otp/i.test(`${errorCode} ${errorDescription}`);
        router.replace(
          isRecovery ? '/forgot-password?resetError=expired' : `/login?verifyError=${expired ? 'expired' : 'invalid'}`,
        );
        return;
      }

      const code = search.get('code');
      if (!code) {
        const { data } = await sb.auth.getSession();
        if (data.session) {
          markLoginTime();
          router.replace(isRecovery ? '/reset-password' : '/dashboard?verified=1');
          return;
        }
        router.replace(isRecovery ? '/forgot-password?resetError=expired' : '/login?verifyError=missing');
        return;
      }

      const { error } = await sb.auth.exchangeCodeForSession(code);
      if (error) {
        const expired = /expired|invalid|flow/i.test(error.message);
        router.replace(
          isRecovery
            ? '/forgot-password?resetError=expired'
            : `/login?verifyError=${expired ? 'expired' : 'invalid'}`,
        );
        return;
      }

      clearLoginMarker();
      markLoginTime();
      if (isRecovery) {
        router.replace('/reset-password');
        return;
      }
      router.replace('/dashboard?verified=1');
    };

    run().catch(() => {
      setFailed(true);
      setMessage('Could not confirm the link. Check your internet connection and open the email link again.');
    });
  }, [router]);

  return (
    <section className="auth-page">
      <div className="auth-panel" style={{ margin: '12vh auto', maxWidth: 520 }}>
        {failed ? (
          <>
            <p className="eyebrow">EMAIL LINK</p>
            <h1 className="auth-title">Link not confirmed.</h1>
            <p className="auth-lede">{message}</p>
            <p className="auth-switch">
              <Link href="/login">Back to sign in</Link>
            </p>
          </>
        ) : (
          <div className="portal-loading" role="status" aria-live="polite">
            {failed ? <ShieldAlert size={22} aria-hidden="true" /> : <Loader2 size={22} className="spin" aria-hidden="true" />}
            <span>{message}</span>
          </div>
        )}
      </div>
    </section>
  );
}
