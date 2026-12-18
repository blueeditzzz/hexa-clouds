'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Bell,
  BellRing,
  BookOpen,
  ChevronRight,
  CircleDollarSign,
  CreditCard,
  FileText,
  Gamepad2,
  LayoutDashboard,
  LifeBuoy,
  Loader2,
  Lock,
  LogOut,
  MailCheck,
  Megaphone,
  MessageCircle,
  Package,
  Receipt,
  Server,
  Send,
  Settings,
  ShieldAlert,
  ShoppingCart,
  User as UserIcon,
} from 'lucide-react';
import { formatRupees } from '@/lib/catalog';
import { asset } from '@/lib/assets';
import { friendlyAuthError, validateNewPassword } from '@/lib/auth-client';
import { appUrl, clearLoginMarker, getSupabase, supabaseConfigured } from '@/lib/supabase';

interface MeUser {
  id: string;
  username: string;
  email: string;
  role: string;
  displayName: string;
  bio: string;
  emailVerified: boolean;
  emailVerifiedAt?: string | null;
  createdAt: string;
}

interface Announcement {
  id: string;
  title: string;
  body: string;
  date: string;
  pinned: boolean;
  published: boolean;
}

interface Ticket {
  id: string;
  subject: string;
  message: string;
  status: 'open' | 'closed';
  createdAt: string;
  updatedAt: string;
}

interface MeData {
  user: MeUser | null;
  guest: boolean;
  announcements: Announcement[];
  notifications: { id: string; title: string; body: string; createdAt: string; read: boolean }[];
  tickets: Ticket[];
  counts: Record<string, number>;
  ticketsEnabled: boolean;
}

interface PlanSummary {
  id: string;
  name: string;
  category: string;
  tagline: string;
  monthlyPrice: number;
  isFeatured: boolean;
  isFreeReward: boolean;
}

interface PlansData {
  plans: PlanSummary[];
  categories: { category: string; label: string; count: number }[];
  discordUrl: string;
  currencySymbol: string;
}

type TabKey =
  | 'overview'
  | 'services'
  | 'game'
  | 'vps'
  | 'plans'
  | 'orders'
  | 'billing'
  | 'invoices'
  | 'support'
  | 'announcements'
  | 'notifications'
  | 'settings'
  | 'profile';

const NAV_GROUPS: { label: string; items: { key: TabKey; label: string; icon: typeof LayoutDashboard }[] }[] = [
  {
    label: 'Workspace',
    items: [
      { key: 'overview', label: 'Overview', icon: LayoutDashboard },
      { key: 'announcements', label: 'Announcements', icon: Megaphone },
      { key: 'notifications', label: 'Notifications', icon: Bell },
    ],
  },
  {
    label: 'Hosting',
    items: [
      { key: 'services', label: 'My Services', icon: Package },
      { key: 'game', label: 'Game Hosting', icon: Gamepad2 },
      { key: 'vps', label: 'VPS Hosting', icon: Server },
      { key: 'plans', label: 'Available Plans', icon: BookOpen },
    ],
  },
  {
    label: 'Billing',
    items: [
      { key: 'orders', label: 'Orders', icon: ShoppingCart },
      { key: 'billing', label: 'Billing', icon: CircleDollarSign },
      { key: 'invoices', label: 'Invoices', icon: Receipt },
    ],
  },
  {
    label: 'Account',
    items: [
      { key: 'support', label: 'Support', icon: LifeBuoy },
      { key: 'profile', label: 'Profile', icon: UserIcon },
      { key: 'settings', label: 'Account Settings', icon: Settings },
    ],
  },
];

const TAB_COPY: Record<TabKey, { eyebrow: string; title: string }> = {
  overview: { eyebrow: 'CLIENT PORTAL', title: 'Overview' },
  services: { eyebrow: 'HOSTING', title: 'My Services' },
  game: { eyebrow: 'HOSTING', title: 'Game Hosting' },
  vps: { eyebrow: 'HOSTING', title: 'VPS Hosting' },
  plans: { eyebrow: 'CATALOG', title: 'Available Plans' },
  orders: { eyebrow: 'BILLING', title: 'Orders' },
  billing: { eyebrow: 'BILLING', title: 'Billing' },
  invoices: { eyebrow: 'BILLING', title: 'Invoices' },
  support: { eyebrow: 'HELP', title: 'Support' },
  announcements: { eyebrow: 'UPDATES', title: 'Announcements' },
  notifications: { eyebrow: 'UPDATES', title: 'Notifications' },
  settings: { eyebrow: 'ACCOUNT', title: 'Account Settings' },
  profile: { eyebrow: 'ACCOUNT', title: 'Profile' },
};

function fmtDate(value: string) {
  try {
    return new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  } catch {
    return value;
  }
}

function AuthPrompt({ title, text }: { title: string; text: string }) {
  return (
    <div className="portal-prompt">
      <span className="portal-prompt-icon" aria-hidden="true">
        <Lock size={22} />
      </span>
      <h3>{title}</h3>
      <p>{text}</p>
      <div className="portal-prompt-actions">
        <Link href="/login" className="btn btn-primary btn-sm">
          <span className="btn-label">Sign in to continue</span>
        </Link>
        <Link href="/register" className="btn btn-secondary btn-sm">
          <span className="btn-label">Create free account</span>
        </Link>
      </div>
      <p className="portal-prompt-note">Guest mode cannot access private records, billing details or account changes.</p>
    </div>
  );
}

export default function DashboardApp({ initialTab = 'overview', catalogData }: { initialTab?: string; catalogData: PlansData }) {
  const router = useRouter();
  const validTabs = useMemo(() => NAV_GROUPS.flatMap((g) => g.items.map((i) => i.key)), []);
  const [tab, setTab] = useState<TabKey>((validTabs.includes(initialTab as TabKey) ? initialTab : 'overview') as TabKey);
  const [me, setMe] = useState<MeData | null>(null);
  const [catalog] = useState<PlansData>(catalogData);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  // Read the initial tab and verification notice from the URL (?tab=...&verified=1).
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    const requested = url.searchParams.get('tab');
    if (requested && validTabs.includes(requested as TabKey)) setTab(requested as TabKey);
    if (url.searchParams.get('verified') === '1') {
      setToast({ kind: 'ok', text: 'Email verified. Welcome to your client dashboard.' });
    }
  }, [validTabs]);

  const loadMe = useCallback(async () => {
    const fallback: MeData = {
      user: null,
      guest: false,
      announcements: [],
      notifications: [],
      tickets: [],
      counts: { plans: catalog.plans.length, announcements: 0, tickets: 0, openTickets: 0 },
      ticketsEnabled: false,
    };
    const sb = getSupabase();
    const { data: sessionData } = await sb.auth.getSession();
    const authUser = sessionData.session?.user;
    if (!authUser) {
      setMe(fallback);
      return;
    }
    const verified = Boolean(authUser.email_confirmed_at || (authUser as { confirmed_at?: string }).confirmed_at);
    const [profileRes, annRes, notifRes, ticketRes] = await Promise.all([
      sb.from('profiles').select('username, display_name, bio, created_at').eq('id', authUser.id).maybeSingle(),
      sb.from('announcements').select('id, title, body, date, pinned, published').eq('published', true).order('pinned', { ascending: false }).order('date', { ascending: false }),
      sb.from('notifications').select('id, title, body, created_at, read').eq('user_id', authUser.id).order('created_at', { ascending: false }),
      verified
        ? sb.from('tickets').select('id, subject, message, status, created_at, updated_at').eq('user_id', authUser.id).order('created_at', { ascending: false })
        : Promise.resolve({ data: [] as unknown[], error: null }),
    ]);
    const profile = profileRes.data as { username?: string; display_name?: string; bio?: string; created_at?: string } | null;
    const announcements = ((annRes.data || []) as { id: string; title: string; body: string; date: string; pinned: boolean; published: boolean | null }[]).map((a) => ({
      id: a.id,
      title: a.title,
      body: a.body,
      date: a.date,
      pinned: Boolean(a.pinned),
      published: a.published !== false,
    }));
    const notifications = ((notifRes.data || []) as { id: string; title: string; body: string; created_at: string; read: boolean | null }[]).map((n) => ({
      id: n.id,
      title: n.title,
      body: n.body,
      createdAt: n.created_at,
      read: Boolean(n.read),
    }));
    const tickets = ((ticketRes.data || []) as { id: string; subject: string; message: string; status: string; created_at: string; updated_at: string }[]).map((t) => ({
      id: t.id,
      subject: t.subject,
      message: t.message,
      status: (t.status === 'closed' ? 'closed' : 'open') as 'open' | 'closed',
      createdAt: t.created_at,
      updatedAt: t.updated_at,
    }));
    const username = profile?.username || String(authUser.user_metadata?.username || '') || authUser.email?.split('@')[0] || 'member';
    const user: MeUser = {
      id: authUser.id,
      username,
      email: authUser.email || '',
      role: 'user',
      displayName: profile?.display_name || String(authUser.user_metadata?.display_name || '') || username,
      bio: profile?.bio || '',
      emailVerified: verified,
      emailVerifiedAt: authUser.email_confirmed_at || null,
      createdAt: profile?.created_at || authUser.created_at,
    };
    setMe({
      user,
      guest: false,
      announcements,
      notifications,
      tickets,
      counts: {
        plans: catalog.plans.length,
        announcements: announcements.length,
        tickets: tickets.length,
        openTickets: tickets.filter((t) => t.status === 'open').length,
      },
      ticketsEnabled: verified,
    });
  }, [catalog.plans.length]);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        if (!supabaseConfigured) throw new Error('Login is not configured on this site yet.');
        await loadMe();
      } catch (err) {
        if (alive) setToast({ kind: 'err', text: friendlyAuthError(err, 'Could not load dashboard data. Refresh the page to try again.') });
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [loadMe]);

  useEffect(() => {
    if (!toast) return undefined;
    const t = window.setTimeout(() => setToast(null), 5000);
    return () => window.clearTimeout(t);
  }, [toast]);

  const selectTab = (key: TabKey) => {
    setTab(key);
    const url = new URL(window.location.href);
    if (key === 'overview') url.searchParams.delete('tab');
    else url.searchParams.set('tab', key);
    window.history.replaceState(null, '', url.toString());
  };

  const user = me?.user || null;
  const guest = Boolean(me?.guest && !user);
  const verified = Boolean(user?.emailVerified);
  const [resendBusy, setResendBusy] = useState(false);
  const [resendNote, setResendNote] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const firstName = user ? user.displayName || user.username : 'Guest';
  const discordUrl = catalog?.discordUrl || 'https://discord.gg/YfKjgFhqHE';

  const logout = async () => {
    setBusy(true);
    try {
      if (supabaseConfigured) await getSupabase().auth.signOut();
      clearLoginMarker();
      router.replace('/login');
    } finally {
      setBusy(false);
    }
  };

  const exitGuest = async () => {
    router.replace('/login');
  };

  const resendVerification = async () => {
    if (!user) return;
    setResendBusy(true);
    setResendNote(null);
    try {
      const { error: resendError } = await getSupabase().auth.resend({
        type: 'signup',
        email: user.email,
        options: { emailRedirectTo: appUrl('/auth/callback') },
      });
      if (resendError) {
        const raw = resendError.message.toLowerCase();
        if (raw.includes('already confirmed') || raw.includes('already verified')) {
          setResendNote({ kind: 'ok', text: 'This email address is already verified. Reload the page.' });
          return;
        }
        setResendNote({ kind: 'err', text: friendlyAuthError(resendError, 'Could not resend the verification email.') });
        return;
      }
      setResendNote({ kind: 'ok', text: 'Verification email sent. Check your inbox and spam folder.' });
    } catch (err) {
      setResendNote({ kind: 'err', text: friendlyAuthError(err, 'Network error. Please try again.') });
    } finally {
      setResendBusy(false);
    }
  };

  const VerifyPrompt = ({ text }: { text: string }) => (
    <div className="portal-prompt portal-verify-prompt">
      <span className="portal-prompt-icon" aria-hidden="true">
        <MailCheck size={22} />
      </span>
      <h3>Verify your email to continue</h3>
      <p>{text}</p>
      <div className="portal-prompt-actions">
        <button type="button" className="btn btn-primary btn-sm" onClick={resendVerification} disabled={resendBusy}>
          <span className="btn-label">{resendBusy ? <Loader2 size={14} className="spin" aria-hidden="true" /> : <Send size={14} aria-hidden="true" />} {resendBusy ? 'Sending…' : 'Resend verification email'}</span>
        </button>
      </div>
      {resendNote && <p className={`portal-prompt-note ${resendNote.kind === 'err' ? 'is-err' : ''}`}>{resendNote.text}</p>}
    </div>
  );

  const submitTicket = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const subject = String(data.get('subject') || '').trim();
    const message = String(data.get('message') || '').trim();
    if (subject.length < 3 || message.length < 10) {
      setToast({ kind: 'err', text: 'Add a subject (3+ characters) and a message (10+ characters).' });
      return;
    }
    if (!user) return;
    setBusy(true);
    try {
      const { error: ticketError } = await getSupabase().from('tickets').insert({ user_id: user.id, subject, message });
      if (ticketError) {
        const raw = `${ticketError.code || ''} ${ticketError.message || ''}`.toLowerCase();
        setToast({
          kind: 'err',
          text: raw.includes('row-level security') || raw.includes('42501')
            ? 'Verify your email address to open a support ticket.'
            : friendlyAuthError(ticketError, 'Could not create the ticket.'),
        });
        return;
      }
      form.reset();
      setToast({ kind: 'ok', text: 'Ticket created. The team will reply in Discord or by email.' });
      await loadMe();
    } catch (err) {
      setToast({ kind: 'err', text: friendlyAuthError(err, 'Network error. Please try again.') });
    } finally {
      setBusy(false);
    }
  };

  const saveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (!user) return;
    const username = String(data.get('username') || '').trim();
    if (!/^[a-zA-Z0-9_]{3,24}$/.test(username)) {
      setToast({ kind: 'err', text: 'Username must be 3–24 characters: letters, numbers or underscore.' });
      return;
    }
    setBusy(true);
    try {
      const { error: profileError } = await getSupabase()
        .from('profiles')
        .update({
          username,
          display_name: String(data.get('displayName') || '').trim().slice(0, 60),
          bio: String(data.get('bio') || '').trim().slice(0, 400),
        })
        .eq('id', user.id);
      if (profileError) {
        const taken = profileError.code === '23505' || /duplicate key|unique/i.test(profileError.message || '');
        setToast({
          kind: 'err',
          text: taken
            ? 'This username is already taken. Choose another one.'
            : friendlyAuthError(profileError, 'Could not save profile.'),
        });
        return;
      }
      setToast({ kind: 'ok', text: 'Profile saved.' });
      await loadMe();
    } catch (err) {
      setToast({ kind: 'err', text: friendlyAuthError(err, 'Network error. Please try again.') });
    } finally {
      setBusy(false);
    }
  };

  const changePassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const newPassword = String(data.get('newPassword') || '');
    const currentPassword = String(data.get('currentPassword') || '');
    if (newPassword !== String(data.get('confirmPassword') || '')) {
      setToast({ kind: 'err', text: 'New passwords do not match.' });
      return;
    }
    const pwProblem = validateNewPassword(newPassword);
    if (pwProblem) {
      setToast({ kind: 'err', text: pwProblem });
      return;
    }
    if (!user?.email) return;
    setBusy(true);
    try {
      const sb = getSupabase();
      // Re-check the current password before allowing a change.
      const { error: reauthError } = await sb.auth.signInWithPassword({ email: user.email, password: currentPassword });
      if (reauthError) {
        setToast({
          kind: 'err',
          text: /invalid login credentials/i.test(reauthError.message || '')
            ? 'Current password is not correct.'
            : friendlyAuthError(reauthError, 'Could not verify your current password.'),
        });
        return;
      }
      const { error: updateError } = await sb.auth.updateUser({ password: newPassword });
      if (updateError) {
        setToast({ kind: 'err', text: friendlyAuthError(updateError, 'Could not change password.') });
        return;
      }
      form.reset();
      setToast({ kind: 'ok', text: 'Password updated. Use the new password the next time you sign in.' });
    } catch (err) {
      setToast({ kind: 'err', text: friendlyAuthError(err, 'Network error. Please try again.') });
    } finally {
      setBusy(false);
    }
  };

  if (loading || !me) {
    return (
      <div className="portal-loading" role="status" aria-live="polite">
        <Loader2 size={22} className="spin" aria-hidden="true" />
        <span>Loading your client portal…</span>
      </div>
    );
  }

  const counts = me.counts;
  const maxCategory = Math.max(1, ...(catalog?.categories.map((c) => c.count) || [1]));
  const featured = (catalog?.plans || []).filter((p) => p.isFeatured).slice(0, 4);
  const activeTab = NAV_GROUPS.flatMap((g) => g.items).find((i) => i.key === tab) || NAV_GROUPS[0].items[0];
  const ActiveIcon = activeTab.icon;

  return (
    <section className="portal" aria-label="Client dashboard">
      <div className="portal-shell">
        <aside className="portal-side">
          <div className={`portal-identity ${guest ? 'is-guest' : ''}`}>
            <span className="portal-avatar" aria-hidden="true">
              {guest ? 'G' : (firstName[0] || 'H').toUpperCase()}
            </span>
            <div>
              <strong>{guest ? 'Guest Mode' : firstName}</strong>
              <span>{guest ? 'Browsing without an account' : user?.email}</span>
            </div>
            {guest && <em className="portal-guest-chip">GUEST</em>}
          </div>

          <nav className="portal-nav" aria-label="Dashboard sections">
            {NAV_GROUPS.map((group) => (
              <div className="portal-nav-group" key={group.label}>
                <p className="portal-nav-label">{group.label}</p>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = tab === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      className={`portal-nav-item ${active ? 'is-active' : ''}`}
                      aria-current={active ? 'page' : undefined}
                      onClick={() => selectTab(item.key)}
                    >
                      <Icon size={16} aria-hidden="true" />
                      <span>{item.label}</span>
                      {item.key === 'announcements' && counts.announcements > 0 && <em>{counts.announcements}</em>}
                      {item.key === 'support' && counts.tickets > 0 && <em>{counts.tickets}</em>}
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>

          <div className="portal-side-foot">
            {guest ? (
              <>
                <Link href="/register" className="btn btn-primary btn-sm portal-side-btn">
                  <span className="btn-label">Create free account</span>
                </Link>
                <button type="button" className="portal-side-link" onClick={exitGuest} disabled={busy}>
                  Exit guest mode
                </button>
              </>
            ) : (
              <button type="button" className="portal-side-link" onClick={logout} disabled={busy}>
                <LogOut size={15} aria-hidden="true" /> Sign out
              </button>
            )}
            <Link href="/" className="portal-side-link">
              Back to website
            </Link>
          </div>
        </aside>

        <div className="portal-main">
          <header className="portal-head">
            <div>
              <p className="eyebrow">{TAB_COPY[tab].eyebrow}</p>
              <h1>
                <ActiveIcon size={22} aria-hidden="true" /> {TAB_COPY[tab].title}
              </h1>
            </div>
            <a href={discordUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm portal-deploy-btn">
              <span className="btn-label">
                <MessageCircle size={15} aria-hidden="true" /> Deploy on Discord
              </span>
            </a>
          </header>

          {guest && (
            <div className="portal-guest-banner" role="note">
              <ShieldAlert size={17} aria-hidden="true" />
              <p>
                <strong>Guest Mode.</strong> You can browse plans, announcements, hosting info and the interface. Sign in to manage services, tickets, billing and profile settings.
              </p>
              <Link href="/login" className="btn btn-secondary btn-sm">
                <span className="btn-label">Sign in</span>
              </Link>
            </div>
          )}

          {user && !verified && (
            <div className="portal-guest-banner portal-verify-banner" role="note">
              <MailCheck size={17} aria-hidden="true" />
              <p>
                <strong>Verify your email address.</strong> We sent a verification link to {user.email}. Tickets and profile settings stay locked until you verify. Check your spam folder if you do not see it.
              </p>
              <button type="button" className="btn btn-secondary btn-sm" onClick={resendVerification} disabled={resendBusy}>
                <span className="btn-label">{resendBusy ? 'Sending…' : 'Resend email'}</span>
              </button>
            </div>
          )}
          {user && !verified && resendNote && (
            <div className={`portal-toast ${resendNote.kind === 'err' ? 'is-err' : 'is-ok'}`} role="status" aria-live="polite">
              {resendNote.text}
            </div>
          )}

          {toast && (
            <div className={`portal-toast ${toast.kind === 'err' ? 'is-err' : 'is-ok'}`} role="status" aria-live="polite">
              {toast.text}
            </div>
          )}

          {tab === 'overview' && (
            <div className="portal-stack">
              <div className="portal-hero-card">
                <div>
                  <p className="eyebrow">{guest ? 'WELCOME, GUEST' : 'WELCOME BACK'}</p>
                  <h2>
                    {guest ? 'Explore HexaClouds from the inside.' : `Hello, ${firstName}.`}
                  </h2>
                  <p>
                    {guest
                      ? 'This is the client dashboard in guest mode. Look around, browse every plan and read the latest announcements.'
                      : 'This panel is your home for tickets, announcements and profile settings. Ordering and server provisioning are handled by the HexaClouds team in the official Discord.'}
                  </p>
                  <div className="portal-hero-actions">
                    <Link href="/plans" className="btn btn-primary btn-sm">
                      <span className="btn-label">Browse plans</span>
                    </Link>
                    <a href={discordUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
                      <span className="btn-label">Join official Discord</span>
                    </a>
                  </div>
                </div>
                <div className="portal-hero-mark" aria-hidden="true">
                  <LayoutDashboard size={40} />
                </div>
              </div>

              <div className="portal-stats">
                <div className="portal-stat">
                  <span>Catalog plans</span>
                  <strong>{counts.plans}</strong>
                  <em>across all categories</em>
                </div>
                <div className="portal-stat">
                  <span>Active services</span>
                  <strong>0</strong>
                  <em>provisioning not connected</em>
                </div>
                <div className="portal-stat">
                  <span>Support tickets</span>
                  <strong>{guest ? '—' : counts.tickets}</strong>
                  <em>{guest ? 'sign in to open tickets' : `${counts.openTickets} open`}</em>
                </div>
                <div className="portal-stat">
                  <span>Announcements</span>
                  <strong>{counts.announcements}</strong>
                  <em>published by the team</em>
                </div>
              </div>

              <div className="portal-grid-2">
                <div className="portal-card">
                  <div className="portal-card-head">
                    <h3>Catalog by category</h3>
                    <span className="portal-card-note">Real plan counts</span>
                  </div>
                  <div className="portal-bars">
                    {(catalog?.categories || []).map((c) => (
                      <div className="portal-bar-row" key={c.category}>
                        <span>{c.label}</span>
                        <div className="portal-bar-track">
                          <i style={{ width: `${Math.max(8, Math.round((c.count / maxCategory) * 100))}%` }} />
                        </div>
                        <strong>{c.count}</strong>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="portal-card">
                  <div className="portal-card-head">
                    <h3>Latest announcements</h3>
                    <button type="button" className="text-link" onClick={() => selectTab('announcements')}>
                      View all <ChevronRight size={14} aria-hidden="true" />
                    </button>
                  </div>
                  {me.announcements.length ? (
                    <ul className="portal-list">
                      {me.announcements.slice(0, 3).map((a) => (
                        <li key={a.id}>
                          <span className="portal-list-icon" aria-hidden="true"><Megaphone size={15} /></span>
                          <div>
                            <strong>{a.title}</strong>
                            <p>{a.body}</p>
                            <em>{fmtDate(a.date)}</em>
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="portal-empty-inline">No announcements published yet.</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {tab === 'services' && (
            <div className="portal-stack">
              <div className="portal-empty-card">
                <span className="portal-empty-icon" aria-hidden="true"><Package size={26} /></span>
                <h3>No services in this panel</h3>
                <p>
                  This dashboard is not connected to a live server provider. Service records are not created here, and no fake servers are shown.
                  Your real HexaClouds services are set up by the team after you order in the official Discord.
                </p>
                <div className="portal-empty-actions">
                  <a href={discordUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
                    <span className="btn-label">Order on Discord</span>
                  </a>
                  <Link href="/plans" className="btn btn-secondary btn-sm">
                    <span className="btn-label">Browse plans</span>
                  </Link>
                  <a href="https://panel.hexaclouds.fun" target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">
                    <span className="btn-label">Open game panel</span>
                  </a>
                </div>
              </div>
              {guest && <AuthPrompt title="Guest mode is read-only" text="Sign in to open tickets about a service or manage your account." />}
            </div>
          )}

          {tab === 'game' && (
            <div className="portal-stack">
              <div className="portal-feature-card">
                <img src={asset('/images/photos/gaming-setup.jpg')} alt="Gaming PC setup with monitor, keyboard and lit tower" loading="lazy" />
                <div>
                  <p className="eyebrow">GAME HOSTING</p>
                  <h3>{counts.plans ? `${catalog?.categories.find((c) => c.category === 'MINECRAFT')?.count || 0} Minecraft plans available` : 'Minecraft hosting'}</h3>
                  <p>
                    Budget Intel Xeon Platinum plans and high-clock Performance plans for Minecraft Java &amp; Bedrock. NVMe storage, 1 Gbps DDoS protection and automated backups.
                  </p>
                  <div className="portal-hero-actions">
                    <Link href="/game-hosting" className="btn btn-primary btn-sm">
                      <span className="btn-label">Game hosting page</span>
                    </Link>
                    <a href={discordUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
                      <span className="btn-label">Deploy game server</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'vps' && (
            <div className="portal-stack">
              <div className="portal-feature-card">
                <img src={asset('/images/photos/server-racks.jpg')} alt="Rows of server racks in a data centre corridor" loading="lazy" />
                <div>
                  <p className="eyebrow">VPS HOSTING</p>
                  <h3>{catalog?.categories.find((c) => c.category === 'VPS')?.count || 0} VPS plans available</h3>
                  <p>
                    Delhi, India virtual servers on Intel Xeon Platinum and AMD Ryzen 9 9950X. Root access, NVMe storage, Cloudflare Magic Transit and dedicated IPv4 options.
                  </p>
                  <div className="portal-hero-actions">
                    <Link href="/vps-hosting" className="btn btn-primary btn-sm">
                      <span className="btn-label">VPS hosting page</span>
                    </Link>
                    <a href={discordUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
                      <span className="btn-label">Deploy VPS</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'plans' && (
            <div className="portal-stack">
              <div className="portal-cat-grid">
                {(catalog?.categories || []).map((c) => (
                  <Link href="/plans" className="portal-cat-card" key={c.category}>
                    <span>{c.label}</span>
                    <strong>{c.count}</strong>
                    <em>plans</em>
                    <ChevronRight size={16} aria-hidden="true" />
                  </Link>
                ))}
              </div>
              <div className="portal-card">
                <div className="portal-card-head">
                  <h3>Featured plans</h3>
                  <Link href="/plans" className="text-link">Full catalog <ChevronRight size={14} aria-hidden="true" /></Link>
                </div>
                {featured.length ? (
                  <div className="portal-plan-list">
                    {featured.map((p) => (
                      <div className="portal-plan-row" key={p.id}>
                        <div>
                          <strong>{p.name}</strong>
                          <span>{p.category.replace(/_/g, ' ')} · {p.tagline}</span>
                        </div>
                        <em>{p.isFreeReward ? 'FREE' : `${formatRupees(p.monthlyPrice, catalog?.currencySymbol || '₹')}/mo`}</em>
                        <a href={discordUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
                          <span className="btn-label">Order</span>
                        </a>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="portal-empty-inline">No featured plans. Open the full catalog to see every plan.</p>
                )}
              </div>
            </div>
          )}

          {tab === 'orders' && (
            <div className="portal-stack">
              <div className="portal-empty-card">
                <span className="portal-empty-icon" aria-hidden="true"><ShoppingCart size={26} /></span>
                <h3>No orders in this panel</h3>
                <p>
                  Orders are created by the HexaClouds team inside the official Discord. This panel does not process payments, so order history stays empty here.
                </p>
                <ol className="portal-steps">
                  <li><span>01</span> Pick a plan on the <Link href="/plans">hosting catalog</Link>.</li>
                  <li><span>02</span> Join the official Discord and open an order ticket.</li>
                  <li><span>03</span> The team confirms the plan, payment and deployment.</li>
                </ol>
                <div className="portal-empty-actions">
                  <a href={discordUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
                    <span className="btn-label">Start an order on Discord</span>
                  </a>
                  <Link href="/plans" className="btn btn-secondary btn-sm">
                    <span className="btn-label">View hosting plans</span>
                  </Link>
                </div>
              </div>
            </div>
          )}

          {tab === 'billing' && (
            <div className="portal-stack">
              {guest ? (
                <AuthPrompt title="Billing is private" text="Sign in to view billing information. Guest mode cannot access restricted billing details." />
              ) : (
                <div className="portal-empty-card">
                  <span className="portal-empty-icon" aria-hidden="true"><CreditCard size={26} /></span>
                  <h3>No billing account connected</h3>
                  <p>
                    This build has no payment gateway connected. Real billing records are not shown here. To pay for or renew a service, talk to the team in the official Discord.
                  </p>
                  <div className="portal-empty-actions">
                    <a href={discordUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
                      <span className="btn-label">Billing help on Discord</span>
                    </a>
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === 'invoices' && (
            <div className="portal-stack">
              {guest ? (
                <AuthPrompt title="Invoices are private" text="Sign in to view invoices. Guest mode cannot access restricted billing information." />
              ) : (
                <div className="portal-empty-card">
                  <span className="portal-empty-icon" aria-hidden="true"><FileText size={26} /></span>
                  <h3>No invoices yet</h3>
                  <p>Invoices are issued by the billing team when a real order is processed in Discord. No invoices exist in this panel.</p>
                </div>
              )}
            </div>
          )}

          {tab === 'support' && (
            <div className="portal-stack">
              {user && !verified ? (
                <>
                  <VerifyPrompt text="Support tickets are available after you verify your email address. Open the link in your inbox, or request a new one here." />
                  <div className="portal-card portal-discord-card">
                    <BellRing size={18} aria-hidden="true" />
                    <p>Need fast help right now? The official Discord is the quickest way to reach the team.</p>
                    <a href={discordUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
                      <span className="btn-label">Join Discord</span>
                    </a>
                  </div>
                </>
              ) : !me.ticketsEnabled ? (
                <>
                  <AuthPrompt title="Sign in to open a ticket" text="Guest mode can read announcements and browse plans, but support tickets need a free account." />
                  <div className="portal-card portal-discord-card">
                    <BellRing size={18} aria-hidden="true" />
                    <p>Need fast help right now? The official Discord is the quickest way to reach the team.</p>
                    <a href={discordUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
                      <span className="btn-label">Join Discord</span>
                    </a>
                  </div>
                </>
              ) : (
                <>
                  <div className="portal-card">
                    <div className="portal-card-head">
                      <h3>Open a support ticket</h3>
                      <span className="portal-card-note">Saved in this panel · no email notifications</span>
                    </div>
                    <form className="portal-form" onSubmit={submitTicket}>
                      <div className="field">
                        <label htmlFor="ticket-subject">Subject</label>
                        <input id="ticket-subject" name="subject" type="text" placeholder="Plan question, order help or setup issue" required maxLength={160} />
                      </div>
                      <div className="field">
                        <label htmlFor="ticket-message">Message</label>
                        <textarea id="ticket-message" name="message" rows={4} placeholder="Describe what you need. Include your plan name if it helps." required maxLength={4000} />
                      </div>
                      <div className="portal-form-actions">
                        <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>
                          <span className="btn-label">{busy ? 'Submitting…' : 'Create ticket'}</span>
                        </button>
                        <a href={discordUrl} target="_blank" rel="noopener noreferrer" className="text-link">
                          <MessageCircle size={14} aria-hidden="true" /> Or ask in Discord
                        </a>
                      </div>
                    </form>
                  </div>
                  <div className="portal-card">
                    <div className="portal-card-head">
                      <h3>Your tickets</h3>
                      <span className="portal-card-note">{me.tickets.length} total</span>
                    </div>
                    {me.tickets.length ? (
                      <ul className="portal-ticket-list">
                        {me.tickets.map((t) => (
                          <li key={t.id}>
                            <div className="portal-ticket-top">
                              <strong>{t.subject}</strong>
                              <span className={`portal-ticket-state is-${t.status}`}>{t.status}</span>
                            </div>
                            <p>{t.message}</p>
                            <em>Opened {fmtDate(t.createdAt)}</em>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="portal-empty-inline">No tickets yet. Create one above if you need help from the team.</p>
                    )}
                  </div>
                </>
              )}
            </div>
          )}

          {tab === 'announcements' && (
            <div className="portal-stack">
              {me.announcements.length ? (
                me.announcements.map((a) => (
                  <article className="portal-card portal-announcement" key={a.id}>
                    <div className="portal-card-head">
                      <h3>{a.title}</h3>
                      <span className="portal-card-note">{fmtDate(a.date)}{a.pinned ? ' · Pinned' : ''}</span>
                    </div>
                    <p>{a.body}</p>
                  </article>
                ))
              ) : (
                <div className="portal-empty-card">
                  <span className="portal-empty-icon" aria-hidden="true"><Megaphone size={26} /></span>
                  <h3>No announcements</h3>
                  <p>The team has not published any announcements yet.</p>
                </div>
              )}
            </div>
          )}

          {tab === 'notifications' && (
            <div className="portal-stack">
              {me.notifications.length ? (
                <div className="portal-card">
                  <ul className="portal-list">
                    {me.notifications.map((n) => (
                      <li key={n.id}>
                        <span className="portal-list-icon" aria-hidden="true"><Bell size={15} /></span>
                        <div>
                          <strong>{n.title}</strong>
                          <p>{n.body}</p>
                          <em>{fmtDate(n.createdAt)}</em>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <div className="portal-empty-card">
                  <span className="portal-empty-icon" aria-hidden="true"><Bell size={26} /></span>
                  <h3>No notifications</h3>
                  <p>Account notifications will appear here.</p>
                </div>
              )}
            </div>
          )}

          {tab === 'profile' && (
            <div className="portal-stack">
              {guest || !user ? (
                <AuthPrompt title="Create an account to save a profile" text="Profile details are private to signed-in clients. Guest mode cannot modify account information." />
              ) : !verified ? (
                <VerifyPrompt text="Profile details unlock after you verify your email address. Your profile is read-only until then." />
              ) : (
                <div className="portal-card">
                  <div className="portal-card-head">
                    <h3>Profile details</h3>
                    <span className="portal-card-note">Member since {fmtDate(user.createdAt)}</span>
                  </div>
                  <form className="portal-form" onSubmit={saveProfile}>
                    <div className="portal-form-grid">
                      <div className="field">
                        <label htmlFor="profile-username">Username</label>
                        <input id="profile-username" name="username" type="text" defaultValue={user.username} required minLength={3} maxLength={24} pattern="[A-Za-z0-9_]+" />
                      </div>
                      <div className="field">
                        <label htmlFor="profile-display">Display name</label>
                        <input id="profile-display" name="displayName" type="text" defaultValue={user.displayName} maxLength={60} />
                      </div>
                    </div>
                    <div className="field">
                      <label htmlFor="profile-email">Email</label>
                      <input id="profile-email" type="email" value={user.email} readOnly disabled />
                      <span className="auth-hint">Email changes are handled by support.</span>
                    </div>
                    <div className="field">
                      <label htmlFor="profile-bio">Bio</label>
                      <textarea id="profile-bio" name="bio" rows={3} defaultValue={user.bio} maxLength={400} placeholder="Tell the team about your projects or servers." />
                    </div>
                    <div className="portal-form-actions">
                      <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>
                        <span className="btn-label">{busy ? 'Saving…' : 'Save profile'}</span>
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          )}

          {tab === 'settings' && (
            <div className="portal-stack">
              {guest || !user ? (
                <AuthPrompt title="Sign in to manage account settings" text="Guest mode cannot change passwords or account settings." />
              ) : !verified ? (
                <VerifyPrompt text="Password changes and session controls unlock after you verify your email address." />
              ) : (
                <>
                  <div className="portal-card">
                    <div className="portal-card-head">
                      <h3>Change password</h3>
                      <span className="portal-card-note">Protected by Supabase Auth</span>
                    </div>
                    <form className="portal-form" onSubmit={changePassword}>
                      <div className="field">
                        <label htmlFor="current-password">Current password</label>
                        <input id="current-password" name="currentPassword" type="password" autoComplete="current-password" required />
                      </div>
                      <div className="portal-form-grid">
                        <div className="field">
                          <label htmlFor="new-password">New password</label>
                          <input id="new-password" name="newPassword" type="password" autoComplete="new-password" required minLength={8} />
                        </div>
                        <div className="field">
                          <label htmlFor="confirm-new-password">Confirm new password</label>
                          <input id="confirm-new-password" name="confirmPassword" type="password" autoComplete="new-password" required minLength={8} />
                        </div>
                      </div>
                      <div className="portal-form-actions">
                        <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>
                          <span className="btn-label">{busy ? 'Updating…' : 'Update password'}</span>
                        </button>
                      </div>
                    </form>
                  </div>
                  <div className="portal-card">
                    <div className="portal-card-head">
                      <h3>Session</h3>
                    </div>
                    <p className="portal-muted">
                      You are signed in as <strong>{user.email}</strong>. Supabase Auth manages this session on your device. You can end it at any time.
                    </p>
                    <div className="portal-form-actions">
                      <button type="button" className="btn btn-secondary btn-sm" onClick={logout} disabled={busy}>
                        <span className="btn-label"><LogOut size={14} aria-hidden="true" /> Sign out</span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
