'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Gamepad2,
  Loader2,
  Lock,
  LogIn,
  MailCheck,
  Send,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import CinematicIntro from '@/components/CinematicIntro';
import { WordMark } from '@/components/BrandMark';
import {
  EMAIL_PATTERN,
  checkUsernameAvailable,
  friendlyAuthError,
  validateNewPassword,
} from '@/lib/auth-client';
import {
  appUrl,
  clearLoginMarker,
  getSupabase,
  markLoginTime,
  setRememberPreference,
  supabaseConfigured,
} from '@/lib/supabase';

type Mode = 'login' | 'register' | 'forgot' | 'reset';

function safeNext(value: string): string {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) return '/';
  if (value.startsWith('/login') || value.startsWith('/register') || value.startsWith('/auth/') || value.startsWith('/admin')) return '/';
  return value;
}

export default function AuthShell({ mode }: { mode: Mode }) {
  const router = useRouter();
  const params = useSearchParams();
  const entry = safeNext(params.get('next') || '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [note, setNote] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [view, setView] = useState<Mode>(mode);
  const [switching, setSwitching] = useState(false);
  const switchTimer = useRef<number | null>(null);
  const [registeredEmail, setRegisteredEmail] = useState('');
  const [resendBusy, setResendBusy] = useState(false);
  const [resendMsg, setResendMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [resetLinkValid, setResetLinkValid] = useState<boolean | null>(null);

  // Verification / reset notices from email links.
  useEffect(() => {
    const verified = params.get('verified');
    const verifyError = params.get('verifyError');
    const resetError = params.get('resetError');
    if (verified === '1') {
      setSuccess('Your email address is verified. Sign in to continue.');
    } else if (verifyError) {
      setError(
        verifyError === 'rate'
          ? 'Too many verification attempts. Wait a few minutes and try again.'
          : verifyError === 'missing'
            ? 'The verification link is missing its token.'
            : 'This verification link is invalid or has expired. Sign in and request a new verification email.',
      );
    } else if (resetError) {
      setError('This password reset link is invalid or has expired. Request a new reset email.');
    }
  }, [params]);

  // Already signed in? Skip the login / register screens (not for password recovery).
  useEffect(() => {
    if (!supabaseConfigured) return undefined;
    if (view === 'reset') return undefined;
    let active = true;
    getSupabase()
      .auth.getSession()
      .then(({ data }) => {
        if (!active || !data.session) return;
        if (view === 'forgot') return;
        router.replace(entry);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [entry, router, view]);

  // Password recovery link: a Supabase recovery session must exist before a new password can be saved.
  useEffect(() => {
    if (view !== 'reset') return undefined;
    if (!supabaseConfigured) {
      setResetLinkValid(false);
      return undefined;
    }
    let active = true;
    getSupabase()
      .auth.getSession()
      .then(({ data }) => {
        if (active) setResetLinkValid(Boolean(data.session));
      })
      .catch(() => {
        if (active) setResetLinkValid(false);
      });
    return () => {
      active = false;
    };
  }, [view]);

  useEffect(
    () => () => {
      if (switchTimer.current) window.clearTimeout(switchTimer.current);
    },
    [],
  );

  const switchView = useCallback(
    (target: 'login' | 'register') => {
      if (target === view || switching) return;
      setError('');
      setSuccess('');
      setNote('');
      setResendMsg(null);
      setSwitching(true);
      if (switchTimer.current) window.clearTimeout(switchTimer.current);
      switchTimer.current = window.setTimeout(() => {
        setView(target);
        setSwitching(false);
        const targetPath = target === 'login' ? '/login' : '/register';
        const url = entry !== '/' && target === 'login' ? `${targetPath}?next=${encodeURIComponent(entry)}` : targetPath;
        window.history.replaceState(null, '', url);
      }, 180);
    },
    [entry, switching, view],
  );

  const onLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    setError('');
    setSuccess('');
    const data = new FormData(event.currentTarget);
    const email = String(data.get('identifier') || '').trim().toLowerCase();
    const password = String(data.get('password') || '');
    if (!email || !password) {
      setError('Enter your email address and password.');
      return;
    }
    if (!EMAIL_PATTERN.test(email)) {
      setError('Enter a valid email address, for example you@example.com.');
      return;
    }
    if (!supabaseConfigured) {
      setError('Login is not configured on this site yet. Add the Supabase URL and publishable key, then rebuild.');
      return;
    }
    setBusy(true);
    try {
      setRememberPreference(data.get('remember') === 'on');
      const { data: result, error: signInError } = await getSupabase().auth.signInWithPassword({ email, password });
      if (signInError || !result.session) {
        setError(friendlyAuthError(signInError, 'Login failed. Please try again.'));
        return;
      }
      markLoginTime();
      router.replace(entry);
    } catch (err) {
      setError(friendlyAuthError(err, 'Network error. Please try again.'));
    } finally {
      setBusy(false);
    }
  };

  const onRegister = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    setError('');
    setSuccess('');
    const data = new FormData(event.currentTarget);
    const username = String(data.get('username') || '').trim();
    const email = String(data.get('email') || '').trim().toLowerCase();
    const password = String(data.get('password') || '');
    const confirmPassword = String(data.get('confirmPassword') || '');
    if (!/^[a-zA-Z0-9_]{3,24}$/.test(username)) {
      setError('Username must be 3–24 characters: letters, numbers or underscore.');
      return;
    }
    if (!EMAIL_PATTERN.test(email)) {
      setError('Enter a valid email address, for example you@example.com.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    const pwProblem = validateNewPassword(password);
    if (pwProblem) {
      setError(pwProblem);
      return;
    }
    if (data.get('acceptTerms') !== 'on') {
      setError('You must accept the Terms, Refund Policy and Privacy Policy.');
      return;
    }
    if (!supabaseConfigured) {
      setError('Registration is not configured on this site yet. Add the Supabase URL and publishable key, then rebuild.');
      return;
    }
    setBusy(true);
    try {
      const availability = await checkUsernameAvailable(username);
      if (availability.error) {
        setError(availability.error);
        return;
      }
      if (availability.taken) {
        setError('This username is already taken. Choose another one.');
        return;
      }
      setRememberPreference(true);
      const { data: result, error: signUpError } = await getSupabase().auth.signUp({
        email,
        password,
        options: {
          data: { username, display_name: username },
          emailRedirectTo: appUrl('/auth/callback'),
        },
      });
      if (signUpError) {
        setError(friendlyAuthError(signUpError, 'Registration failed. Please try again.'));
        return;
      }
      if (result.session) {
        // Email confirmation is disabled in this Supabase project; the account is ready now.
        markLoginTime();
        router.replace('/dashboard');
        return;
      }
      setRegisteredEmail(email);
      setSuccess(`We sent a verification link to ${email}.`);
    } catch (err) {
      setError(friendlyAuthError(err, 'Network error. Please try again.'));
    } finally {
      setBusy(false);
    }
  };

  const onResend = async (email: string) => {
    if (!email || !EMAIL_PATTERN.test(email)) {
      setResendMsg({ kind: 'err', text: 'Enter a valid email address first.' });
      return;
    }
    if (!supabaseConfigured) {
      setResendMsg({ kind: 'err', text: 'Email delivery is not configured on this site yet.' });
      return;
    }
    setResendBusy(true);
    setResendMsg(null);
    try {
      const { error: resendError } = await getSupabase().auth.resend({
        type: 'signup',
        email,
        options: { emailRedirectTo: appUrl('/auth/callback') },
      });
      if (resendError) {
        const raw = resendError.message.toLowerCase();
        if (raw.includes('already confirmed') || raw.includes('already verified')) {
          setResendMsg({ kind: 'ok', text: 'This email address is already verified. You can sign in.' });
          return;
        }
        setResendMsg({ kind: 'err', text: friendlyAuthError(resendError, 'Could not resend the email.') });
        return;
      }
      setResendMsg({ kind: 'ok', text: 'Verification email sent. Check your inbox and spam folder.' });
    } catch (err) {
      setResendMsg({ kind: 'err', text: friendlyAuthError(err, 'Network error. Please try again.') });
    } finally {
      setResendBusy(false);
    }
  };

  const onForgot = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    setError('');
    setSuccess('');
    setNote('');
    const data = new FormData(event.currentTarget);
    const email = String(data.get('email') || '').trim().toLowerCase();
    if (!email) {
      setError('Enter your account email.');
      return;
    }
    if (!EMAIL_PATTERN.test(email)) {
      setError('Enter a valid email address, for example you@example.com.');
      return;
    }
    if (!supabaseConfigured) {
      setError('Password reset is not configured on this site yet. Add the Supabase URL and publishable key, then rebuild.');
      return;
    }
    setBusy(true);
    try {
      const { error: resetError } = await getSupabase().auth.resetPasswordForEmail(email, {
        redirectTo: appUrl('/auth/callback?next=/reset-password'),
      });
      if (resetError) {
        const raw = resetError.message.toLowerCase();
        if (raw.includes('rate') || raw.includes('too many') || raw.includes('fetch') || raw.includes('network')) {
          setError(friendlyAuthError(resetError, 'Could not send the reset email. Please try again.'));
          return;
        }
        // Unknown emails are intentionally not revealed by Supabase; show the same message.
      }
      setSuccess('If an account exists for that email, we sent a password reset link. Check your inbox and spam folder. The link expires after a short time and works once.');
      setNote('Reset links open a secure page where you choose a new password.');
    } catch (err) {
      setError(friendlyAuthError(err, 'Network error. Please try again.'));
    } finally {
      setBusy(false);
    }
  };

  const onReset = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    setError('');
    setSuccess('');
    const data = new FormData(event.currentTarget);
    const password = String(data.get('password') || '');
    const confirmPassword = String(data.get('confirmPassword') || '');
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    const pwProblem = validateNewPassword(password);
    if (pwProblem) {
      setError(pwProblem);
      return;
    }
    if (!supabaseConfigured) {
      setError('Password reset is not configured on this site yet.');
      return;
    }
    setBusy(true);
    try {
      const sb = getSupabase();
      const { data: sessionData } = await sb.auth.getSession();
      if (!sessionData.session) {
        setError('This reset link is invalid or has expired. Request a new password reset email.');
        return;
      }
      const { error: updateError } = await sb.auth.updateUser({ password });
      if (updateError) {
        setError(friendlyAuthError(updateError, 'Could not update your password. Request a new reset link.'));
        return;
      }
      await sb.auth.signOut();
      clearLoginMarker();
      setResetLinkValid(false);
      setSuccess('Password updated. Sign in with your new password.');
    } catch (err) {
      setError(friendlyAuthError(err, 'Network error. Please try again.'));
    } finally {
      setBusy(false);
    }
  };

  const titles: Record<Mode, { eyebrow: string; title: string; lede: string }> = {
    login: {
      eyebrow: 'CLIENT PORTAL',
      title: 'Welcome back.',
      lede: 'Sign in to enter the HexaClouds website, manage support tickets and follow announcements.',
    },
    register: {
      eyebrow: 'CREATE ACCOUNT',
      title: 'Join HexaClouds.',
      lede: 'Create your free client account. We send a verification link to your email to unlock tickets and profile settings.',
    },
    forgot: {
      eyebrow: 'PASSWORD RECOVERY',
      title: 'Reset access.',
      lede: 'Enter your account email. We will send a secure, single-use reset link.',
    },
    reset: {
      eyebrow: 'NEW PASSWORD',
      title: 'Choose a password.',
      lede: 'Use at least 8 characters with one letter and one number.',
    },
  };

  const copy = titles[view];
  const passwordInput = (name: string, label: string, autoComplete: string, placeholder: string, id: string) => (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="auth-input-wrap">
        <input
          id={id}
          name={name}
          type={showPassword ? 'text' : 'password'}
          autoComplete={autoComplete}
          placeholder={placeholder}
          required
          minLength={8}
          maxLength={200}
        />
        <button
          type="button"
          className="auth-eye"
          onClick={() => setShowPassword((v) => !v)}
          aria-label={showPassword ? 'Hide password' : 'Show password'}
          aria-pressed={showPassword}
          tabIndex={-1}
        >
          {showPassword ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
        </button>
      </div>
    </div>
  );

  const resetFixed = view === 'reset' && success.length > 0;

  return (
    <section className="auth-page">
      <CinematicIntro />
      <div className="auth-shell">
        <aside className="auth-visual" aria-hidden="true">
          <div className="auth-visual-photo" />
          <div className="auth-visual-shade" />
          <div className="auth-visual-brand">
            <WordMark />
          </div>
          <div className="auth-visual-copy">
            <p className="eyebrow">YOUR INFRASTRUCTURE. YOUR RULES.</p>
            <h2>
              One portal for
              <br />
              <span>every HexaClouds world.</span>
            </h2>
            <ul>
              <li><Gamepad2 size={16} /> Game hosting plans and VPS plans in one place</li>
              <li><ShieldCheck size={16} /> Verified email accounts and secure sessions</li>
              <li><Lock size={16} /> Protected sign-in with Supabase Auth</li>
            </ul>
          </div>
          <p className="auth-visual-credit">Photo: Brian Wong · CC BY-SA 2.0</p>
        </aside>

        <div className="auth-panel">
          {view === 'forgot' || view === 'reset' ? (
            <Link href="/login" className="auth-back">
              <ArrowLeft size={15} aria-hidden="true" /> Back to sign in
            </Link>
          ) : (
            <p className="auth-back auth-back-static">
              <ShieldCheck size={15} aria-hidden="true" /> Secure client entry
            </p>
          )}
          <div className={`auth-morph ${switching ? 'is-switching' : ''}`} key={view}>
            <p className="eyebrow">{copy.eyebrow}</p>
            <h1 className="auth-title">{copy.title}</h1>
            <p className="auth-lede">{copy.lede}</p>

            {view === 'login' && (
              <form className="auth-form" onSubmit={onLogin} noValidate>
                <div className="field">
                  <label htmlFor="login-identifier">Email address</label>
                  <input
                    id="login-identifier"
                    name="identifier"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    required
                    maxLength={160}
                  />
                </div>
                {passwordInput('password', 'Password', 'current-password', 'Your password', 'login-password')}
                <div className="auth-row">
                  <label className="auth-check">
                    <input type="checkbox" name="remember" defaultChecked /> <span>Remember me for 30 days</span>
                  </label>
                  <Link href="/forgot-password" className="auth-link">
                    Forgot password?
                  </Link>
                </div>
                <button type="submit" className="btn btn-primary auth-submit" disabled={busy}>
                  <span className="btn-label">
                    {busy ? <Loader2 size={16} className="spin" aria-hidden="true" /> : <LogIn size={16} aria-hidden="true" />}{' '}
                    {busy ? 'Signing in…' : 'Sign in'}
                  </span>
                </button>
                <p className="auth-switch">
                  New to HexaClouds?{' '}
                  <button type="button" className="auth-switch-btn" onClick={() => switchView('register')}>
                    Create a free account
                  </button>
                </p>
                <p className="auth-switch">
                  <Link href="/forgot-password">Resend verification email</Link>
                </p>
              </form>
            )}

            {view === 'register' && !registeredEmail && (
              <form className="auth-form" onSubmit={onRegister} noValidate>
                <div className="field">
                  <label htmlFor="reg-username">Username</label>
                  <input
                    id="reg-username"
                    name="username"
                    type="text"
                    autoComplete="username"
                    placeholder="hexa_player"
                    required
                    minLength={3}
                    maxLength={24}
                    pattern="[A-Za-z0-9_]+"
                  />
                  <span className="auth-hint">3–24 characters: letters, numbers or underscore.</span>
                </div>
                <div className="field">
                  <label htmlFor="reg-email">Email address</label>
                  <input
                    id="reg-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    required
                    maxLength={160}
                  />
                  <span className="auth-hint">We send a verification link to this address.</span>
                </div>
                {passwordInput('password', 'Password', 'new-password', 'At least 8 characters, letter + number', 'reg-password')}
                {passwordInput('confirmPassword', 'Confirm password', 'new-password', 'Repeat your password', 'reg-confirm')}
                <label className="auth-check auth-terms">
                  <input type="checkbox" name="acceptTerms" />
                  <span>
                    I accept the <Link href="/terms">Terms</Link>, <Link href="/refund">Refund Policy</Link> and{' '}
                    <Link href="/privacy">Privacy Policy</Link>.
                  </span>
                </label>
                <button type="submit" className="btn btn-primary auth-submit" disabled={busy}>
                  <span className="btn-label">
                    {busy ? <Loader2 size={16} className="spin" aria-hidden="true" /> : <UserPlus size={16} aria-hidden="true" />}{' '}
                    {busy ? 'Creating account…' : 'Create account'}
                  </span>
                </button>
                <p className="auth-switch">
                  Already have an account?{' '}
                  <button type="button" className="auth-switch-btn" onClick={() => switchView('login')}>
                    Sign in
                  </button>
                </p>
              </form>
            )}

            {view === 'register' && registeredEmail && (
              <div className="auth-verify-card">
                <span className="auth-verify-icon" aria-hidden="true"><MailCheck size={26} /></span>
                <h2>Check your inbox.</h2>
                <p>
                  We sent a verification link to <strong>{registeredEmail}</strong>. Open it to verify your account. You can
                  sign in right away, but tickets and profile settings stay locked until you verify.
                </p>
                <div className="auth-verify-actions">
                  <button
                    type="button"
                    className="btn btn-secondary auth-submit"
                    onClick={() => onResend(registeredEmail)}
                    disabled={resendBusy}
                  >
                    <span className="btn-label">
                      {resendBusy ? <Loader2 size={16} className="spin" aria-hidden="true" /> : <Send size={16} aria-hidden="true" />}{' '}
                      {resendBusy ? 'Sending…' : 'Resend verification email'}
                    </span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary auth-submit"
                    onClick={() => {
                      router.replace('/dashboard');
                    }}
                  >
                    <span className="btn-label">Continue to dashboard <ArrowRight size={15} aria-hidden="true" /></span>
                  </button>
                </div>
                {resendMsg && (
                  <p className={`form-alert ${resendMsg.kind === 'err' ? 'is-error' : 'is-success'}`}>{resendMsg.text}</p>
                )}
                <p className="auth-switch">
                  Wrong email?{' '}
                  <button
                    type="button"
                    className="auth-switch-btn"
                    onClick={() => {
                      setRegisteredEmail('');
                      setSuccess('');
                      setResendMsg(null);
                    }}
                  >
                    Register again
                  </button>
                </p>
              </div>
            )}

            {view === 'forgot' && (
              <form className="auth-form" onSubmit={onForgot} noValidate>
                <div className="field">
                  <label htmlFor="forgot-email">Account email</label>
                  <input
                    id="forgot-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    required
                    maxLength={160}
                  />
                </div>
                <button type="submit" className="btn btn-primary auth-submit" disabled={busy}>
                  <span className="btn-label">
                    {busy ? <Loader2 size={16} className="spin" aria-hidden="true" /> : <Send size={16} aria-hidden="true" />}{' '}
                    {busy ? 'Sending reset email…' : 'Send reset email'}
                  </span>
                </button>
                <p className="auth-switch">
                  <Link href="/login">Back to sign in</Link>
                </p>
              </form>
            )}

            {view === 'reset' && (
              <form className="auth-form" onSubmit={onReset} noValidate>
                {resetLinkValid === false && !resetFixed && (
                  <p className="form-alert is-error">
                    This reset link is invalid or has expired. Request a new one from the{' '}
                    <Link href="/forgot-password">forgot password page</Link>.
                  </p>
                )}
                {resetLinkValid && !resetFixed && (
                  <>
                    {passwordInput('password', 'New password', 'new-password', 'At least 8 characters, letter + number', 'reset-password')}
                    {passwordInput('confirmPassword', 'Confirm new password', 'new-password', 'Repeat your new password', 'reset-confirm')}
                    <button type="submit" className="btn btn-primary auth-submit" disabled={busy}>
                      <span className="btn-label">
                        {busy ? <Loader2 size={16} className="spin" aria-hidden="true" /> : <CheckCircle2 size={16} aria-hidden="true" />}{' '}
                        {busy ? 'Updating…' : 'Set new password'}
                      </span>
                    </button>
                  </>
                )}
                {resetFixed && (
                  <Link href="/login" className="btn btn-primary auth-submit">
                    <span className="btn-label">Go to sign in <ArrowRight size={15} aria-hidden="true" /></span>
                  </Link>
                )}
                <p className="auth-switch">
                  <Link href="/login">Back to sign in</Link>
                </p>
              </form>
            )}
          </div>

          <div className="auth-live" aria-live="polite">
            {!supabaseConfigured && (
              <p className="form-alert is-error">
                Login is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, then rebuild.
              </p>
            )}
            {error && <p className="form-alert is-error">{error}</p>}
            {success && view !== 'register' && view !== 'reset' && (
              <div className="form-alert is-success">
                <p><CheckCircle2 size={16} aria-hidden="true" /> {success}</p>
                {note && <p className="auth-reset-note">{note}</p>}
              </div>
            )}
            {success && view === 'reset' && (
              <div className="form-alert is-success">
                <p><CheckCircle2 size={16} aria-hidden="true" /> {success}</p>
              </div>
            )}
            {success && view === 'register' && !registeredEmail && (
              <div className="form-alert is-success">
                <p><CheckCircle2 size={16} aria-hidden="true" /> {success}</p>
              </div>
            )}
          </div>

          {view === 'login' && (
            <p className="auth-foot-note">
              Accounts are protected by Supabase Auth with email verification. A verified email unlocks support tickets and
              profile settings.
            </p>
          )}
          {view === 'register' && (
            <p className="auth-foot-note">
              Verify your email address to open support tickets and manage your profile. Verification links expire after a
              short time and can be resent from this page.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
