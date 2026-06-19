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

-- This is a private personal tracker behind a front-end password gate. RLS is on
-- with an open policy so the public (publishable) key can read/write. The app's
-- "tulsa" password gate is a soft UI lock, not database-level security.
alter table public.entries enable row level security;

drop policy if exists "allow all" on public.entries;
create policy "allow all" on public.entries
  for all using (true) with check (true);

-- ---- Seeding ----
-- This public repo ships with no seed data on purpose (the original entries
-- contain private clinical notes). To start with sample rows, insert your own,
-- e.g.:
-- insert into public.entries (entry_date, category, activity, hours, notes)
-- values ('2026-01-01', 'Direct Client Care', 'Individual Therapy', 2, 'Example');
