-- ============================================================
-- Clinical Hours Tracker — Supabase schema
-- Paste this whole file into Supabase: SQL Editor -> New query -> Run.
-- Safe to re-run on a FRESH project: it drops and recreates the table.
-- (Do NOT run this against a database that already has real data — it wipes it.
--  To only change security on an existing DB, use auth-lockdown.sql instead.)
-- ============================================================

create extension if not exists "pgcrypto";

drop table if exists public.entries cascade;

create table public.entries (
  id           uuid primary key default gen_random_uuid(),
  entry_date   date not null,
  category     text not null,
  activity     text not null default '',
  hours        numeric not null default 0,
  is_group     boolean not null default false,
  is_supervision boolean not null default false,
  notes        text not null default '',
  status       text not null default 'logged' check (status in ('logged','scheduled')),
  created_at   timestamptz not null default now()
);

create index entries_date_idx on public.entries (entry_date);
create index entries_status_idx on public.entries (status);

-- Row Level Security: only signed-in users can read or write. This keeps the
-- data (including private notes) unreadable to anyone hitting the public API
-- without a valid login. Create a user in Supabase Auth, then log in via the app.
alter table public.entries enable row level security;

drop policy if exists "allow all" on public.entries;
drop policy if exists "authenticated access" on public.entries;
drop policy if exists "owner only" on public.entries;
-- Only the single owner account (by email) can read/write. Must match
-- NEXT_PUBLIC_LOGIN_EMAIL in the app.
create policy "owner only" on public.entries
  for all
  to authenticated
  using ((auth.jwt() ->> 'email') = 'tracker@hourstracker.app')
  with check ((auth.jwt() ->> 'email') = 'tracker@hourstracker.app');

-- ---- Seeding ----
-- This public repo ships with no seed data on purpose (the original entries
-- contain private clinical notes). To start with sample rows, insert your own,
-- e.g.:
-- insert into public.entries (entry_date, category, activity, hours, notes)
-- values ('2026-01-01', 'Direct Client Care', 'Individual Therapy', 2, 'Example');
