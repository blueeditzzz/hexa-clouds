-- ---------------------------------------------------------------------------
-- HexaClouds — Supabase schema, Row Level Security and triggers
--
-- Run this once in: Supabase Dashboard -> SQL Editor -> New query -> paste -> Run.
-- It is safe to run again: every object uses IF NOT EXISTS / CREATE OR REPLACE,
-- and it never deletes or overwrites existing rows.
--
-- Tables created:
--   profiles         One row per auth user. Public profile fields (username,
--                    display name, bio). A user can read and update only their
--                    own row. The email column is read-only for users.
--   notifications    Private account notifications. A trigger adds a welcome
--                    notification on signup. Users read/update only their own.
--   tickets          Support tickets. Only email-verified users can create
--                    them, and users see only their own tickets.
--   contact_messages Contact form submissions. Signed-in users can insert only;
--                    nobody can read them from the browser. Read them in the
--                    Supabase Dashboard (or with a server-side service key).
--   announcements    Public announcements shown in the dashboard. Read-only for
--                    visitors; manage rows in the Supabase Dashboard.
--
-- No admin data or admin role is stored in this database. The admin panel and
-- source editor stay in the original Node.js project and are not part of the
-- GitHub Pages site.
-- ---------------------------------------------------------------------------

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Helper functions
-- ---------------------------------------------------------------------------

-- True when the signed-in user has confirmed their email address.
create or replace function public.is_verified()
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select exists (
    select 1 from auth.users u
    where u.id = auth.uid() and u.email_confirmed_at is not null
  );
$$;
revoke all on function public.is_verified() from public;
grant execute on function public.is_verified() to authenticated;

-- Public username availability check used by the registration form.
-- Returns true only when the name is valid and not already used (case-insensitive).
create or replace function public.username_available(name text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select
    coalesce(name, '') ~ '^[A-Za-z0-9_]{3,24}$'
    and not exists (
      select 1 from public.profiles p where lower(p.username) = lower(name)
    );
$$;
revoke all on function public.username_available(text) from public;
grant execute on function public.username_available(text) to anon, authenticated;

-- Keeps updated_at current on row updates.
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null check (username ~ '^[A-Za-z0-9_]{3,24}$'),
  display_name text not null default '' check (char_length(display_name) <= 60),
  bio text not null default '' check (char_length(bio) <= 400),
  email text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists profiles_username_lower_key on public.profiles (lower(username));

alter table public.profiles enable row level security;
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
-- Column-level privileges: users may change only these columns, never id, email or created_at.
grant update (username, display_name, bio, updated_at) on public.profiles to authenticated;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select to authenticated
  using (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop trigger if exists profiles_touch_updated_at on public.profiles;
create trigger profiles_touch_updated_at
  before update on public.profiles
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- notifications (private, per user)
-- ---------------------------------------------------------------------------
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) <= 160),
  body text not null check (char_length(body) <= 2000),
  read boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists notifications_user_id_idx on public.notifications (user_id, created_at desc);

alter table public.notifications enable row level security;
revoke all on public.notifications from anon, authenticated;
grant select on public.notifications to authenticated;
grant update (read) on public.notifications to authenticated;

drop policy if exists "notifications_select_own" on public.notifications;
create policy "notifications_select_own" on public.notifications
  for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "notifications_update_own" on public.notifications;
create policy "notifications_update_own" on public.notifications
  for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- tickets (support tickets, verified users only)
-- ---------------------------------------------------------------------------
create table if not exists public.tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  subject text not null check (char_length(subject) between 3 and 160),
  message text not null check (char_length(message) between 10 and 4000),
  status text not null default 'open' check (status in ('open', 'closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists tickets_user_id_idx on public.tickets (user_id, created_at desc);

alter table public.tickets enable row level security;
revoke all on public.tickets from anon, authenticated;
grant select, insert on public.tickets to authenticated;

drop policy if exists "tickets_select_own" on public.tickets;
create policy "tickets_select_own" on public.tickets
  for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "tickets_insert_own_verified" on public.tickets;
create policy "tickets_insert_own_verified" on public.tickets
  for insert to authenticated
  with check (auth.uid() = user_id and public.is_verified());

drop trigger if exists tickets_touch_updated_at on public.tickets;
create trigger tickets_touch_updated_at
  before update on public.tickets
  for each row execute function public.touch_updated_at();

-- Users cannot change ticket status or delete tickets from the browser.
-- Support staff update them in the Supabase Dashboard or with a server-side key.

-- ---------------------------------------------------------------------------
-- contact_messages (write-only from the browser)
-- ---------------------------------------------------------------------------
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid default auth.uid() references auth.users(id) on delete set null,
  name text not null check (char_length(name) between 1 and 120),
  email text not null check (char_length(email) between 5 and 160 and position('@' in email) > 1),
  subject text not null check (char_length(subject) between 1 and 180),
  message text not null check (char_length(message) between 1 and 5000),
  created_at timestamptz not null default now()
);
create index if not exists contact_messages_created_at_idx on public.contact_messages (created_at desc);

alter table public.contact_messages enable row level security;
revoke all on public.contact_messages from anon, authenticated;
grant insert on public.contact_messages to authenticated;

drop policy if exists "contact_messages_insert_signed_in" on public.contact_messages;
create policy "contact_messages_insert_signed_in" on public.contact_messages
  for insert to authenticated
  with check (auth.uid() is not null);

-- No select / update / delete policy for browser roles: messages stay private.

-- ---------------------------------------------------------------------------
-- announcements (public read of published rows)
-- ---------------------------------------------------------------------------
create table if not exists public.announcements (
  id text primary key default ('ann-' || encode(gen_random_bytes(6), 'hex')),
  title text not null check (char_length(title) between 1 and 180),
  body text not null check (char_length(body) between 1 and 4000),
  date timestamptz not null default now(),
  pinned boolean not null default false,
  published boolean not null default true
);

alter table public.announcements enable row level security;
revoke all on public.announcements from anon, authenticated;
grant select on public.announcements to anon, authenticated;

drop policy if exists "announcements_read_published" on public.announcements;
create policy "announcements_read_published" on public.announcements
  for select to anon, authenticated
  using (published = true);

-- Initial announcement that existed in the original site data.
insert into public.announcements (id, title, body, date, pinned, published)
select
  'ann-welcome',
  'Welcome to the HexaClouds dashboard',
  'This panel is the new client area for HexaClouds. Ordering and deployments now start in the official Discord server. Live service provisioning is not connected to this panel yet.',
  now(),
  true,
  true
where not exists (select 1 from public.announcements where id = 'ann-welcome');

-- ---------------------------------------------------------------------------
-- New auth user -> profile + welcome notification
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  desired text;
  final_name text;
  suffix text;
begin
  desired := trim(coalesce(new.raw_user_meta_data ->> 'username', ''));
  if desired !~ '^[A-Za-z0-9_]{3,24}$' then
    desired := 'user_' || substr(replace(new.id::text, '-', ''), 1, 8);
  end if;

  final_name := desired;
  if exists (select 1 from public.profiles p where lower(p.username) = lower(final_name)) then
    suffix := '_' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 4);
    final_name := substr(desired, 1, 24 - length(suffix)) || suffix;
  end if;

  begin
    insert into public.profiles (id, username, display_name, bio, email)
    values (
      new.id,
      final_name,
      left(coalesce(nullif(trim(coalesce(new.raw_user_meta_data ->> 'display_name', '')), ''), final_name), 60),
      '',
      coalesce(new.email, '')
    )
    on conflict (id) do nothing;

    insert into public.notifications (user_id, title, body)
    values (new.id, 'Welcome to HexaClouds', 'Verify your email address to unlock support tickets and profile settings.');
  exception when others then
    -- A conflict must never block account creation.
    insert into public.profiles (id, username, display_name, bio, email)
    values (
      new.id,
      'user_' || substr(replace(new.id::text, '-', ''), 1, 8),
      'HexaClouds Member',
      '',
      coalesce(new.email, '')
    )
    on conflict (id) do nothing;
  end;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
